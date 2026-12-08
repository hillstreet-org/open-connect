import CoreServices
import Foundation

final class UploadWatcher: @unchecked Sendable {
    let queue = DispatchQueue(label: "macos-b2-upload")
    private let pythonArguments: [String]
    private var pending = false
    private var debouncing = false
    private var running = false

    init(pythonArguments: [String]) {
        self.pythonArguments = pythonArguments
    }

    // The event stream, retry timer, and subprocess completion share this queue.
    func schedule() {
        pending = true
        guard !running, !debouncing else { return }
        debouncing = true
        queue.asyncAfter(deadline: .now() + .seconds(2)) { [self] in
            debouncing = false
            startUpload()
        }
    }

    private func startUpload() {
        pending = false
        running = true
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/usr/bin/env")
        process.arguments = ["python3", "-B"] + pythonArguments
        process.standardOutput = FileHandle.standardOutput
        process.standardError = FileHandle.standardError
        process.terminationHandler = { [weak self] _ in
            guard let self else { return }
            queue.async {
                self.running = false
                if self.pending {
                    self.schedule()
                }
            }
        }
        do {
            try process.run()
        } catch {
            running = false
            FileHandle.standardError.write(Data("The backup job could not start. It will retry at the next scan.\n".utf8))
        }
    }
}

let arguments = Array(CommandLine.arguments.dropFirst())
guard arguments.count >= 2, URL(fileURLWithPath: arguments[0]).lastPathComponent == "macos_b2_upload.py" else {
    FileHandle.standardError.write(Data("Usage: watch-macos-b2-upload macos_b2_upload.py SOURCE [pilot options]\n".utf8))
    exit(2)
}

let watchPath = NSString(string: arguments[1]).expandingTildeInPath
let watcher = UploadWatcher(pythonArguments: arguments)
var context = FSEventStreamContext(
    version: 0,
    info: Unmanaged.passUnretained(watcher).toOpaque(),
    retain: nil,
    release: nil,
    copyDescription: nil
)

let flags = FSEventStreamCreateFlags(
    kFSEventStreamCreateFlagFileEvents | kFSEventStreamCreateFlagWatchRoot
)
guard let stream = FSEventStreamCreate(
    kCFAllocatorDefault,
    { _, pointer, _, _, _, _ in
        guard let pointer else { return }
        Unmanaged<UploadWatcher>.fromOpaque(pointer).takeUnretainedValue().schedule()
    },
    &context,
    [watchPath] as CFArray,
    FSEventStreamEventId(kFSEventStreamEventIdSinceNow),
    1.0,
    flags
) else {
    FileHandle.standardError.write(Data("The macOS file watcher could not initialize.\n".utf8))
    exit(1)
}
FSEventStreamSetDispatchQueue(stream, watcher.queue)
guard FSEventStreamStart(stream) else {
    FSEventStreamInvalidate(stream)
    FSEventStreamRelease(stream)
    FileHandle.standardError.write(Data("The macOS file watcher could not start.\n".utf8))
    exit(1)
}

let reconciliation = DispatchSource.makeTimerSource(queue: watcher.queue)
reconciliation.schedule(deadline: .now() + .seconds(60), repeating: .seconds(60), leeway: .seconds(5))
reconciliation.setEventHandler { watcher.schedule() }
reconciliation.resume()
watcher.queue.async { watcher.schedule() }

dispatchMain()
