---
name: openrouter-models
description: Discover and use only live, verified zero-priced chat models through the OpenRouter free-model gateway.
triggers:
  - /models
  - /openrouter
  - /list-models
  - /model-info
---

# OpenRouter Models Skill

Access OpenRouter's live free-model catalog and route requests through verified zero-priced chat models only.

## Capabilities

### Model Discovery
- List chat models from the live OpenRouter catalog that have verified zero pricing
- Filter models by provider, capability, or pricing
- Get detailed model information and specifications
- Discover only zero-priced models automatically

### Model Routing
- Automatic routing to OpenRouter's free model router
- Never fall back to paid models; return an availability or rate-limit error instead
- Intelligent model selection based on task requirements
- Free-model rotation within the OpenRouter catalog only

### Model Optimization
- Automatic model rotation when rate limits are hit
- Parallel model execution for faster results
- Strict zero-cost model selection
- Capability-aware selection among verified free chat models

## Usage

### List Verified Free Models
```
/models free
```

### Get Model Information
```
/model-info <model-id>
```

### Route to a Free Model
```
/openrouter route --task <task-description>
```

### Use Free Models Only
```
/openrouter free-only
```

## Integration

This skill uses OpenRouter as the only model provider. Do not route through other providers or subscription accounts.

## Automatic Features

- Free Only: Never requests a paid model or paid fallback
- Auto Rotation: Rotates only among verified zero-priced OpenRouter chat models
- Multi-Model: Parallel requests are permitted only when every selected model is verified zero-priced
- Professional Setup: Use only capabilities supported by the selected free model
