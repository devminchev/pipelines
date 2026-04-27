# pipes-data-bridge

A centralized GitLab CI/CD pipeline template library for standardized continuous integration and deployment across multiple technology stacks at Gamesys/Excite Native.

## Purpose

Provides reusable, battle-tested CI/CD pipeline configurations that enforce consistent quality gates, security scanning, and deployment workflows across the organization. Reduces duplication and serves as the single source of truth for build and deployment procedures.

## Supported Technologies

- **Rust** - Services and libraries with cargo-based builds
- **Node.js** - JavaScript/TypeScript applications (Node 20)
- **Static Web Apps** - HTML/CSS/JS deployments via SSH
- **AWS** - Lambda functions and S3-based configuration management

## Key Components

### Rust Pipelines (`rust/`, `rust-paas/`)
- **Checks**: Linting (clippy), testing, auditing, SonarQube, NexusIQ scanning
- **Build & Push**: Docker image creation and publishing to Artifactory
- **Tagging**: Semantic versioning with `cog` tool
- **Contract Tests**: API validation using Dredd
- **Promotions**: RC and release bucket workflows

### Node.js Pipelines (`node/`)
- Pre-commit validation
- Yarn-based build, lint, and test workflows
- Semantic PR validation
- **Nx run-many checks** (`node/nx.run-many.checks.gitlab-ci.yml`) — generic Nx monorepo build/lint/test via `nx run-many`. Auto-detects package manager (npm/yarn/pnpm). For non-AWS Nx monorepos.

### Static Web Apps (`nw-apps/`)
- SSH-based deployment to web servers
- Build and copy to web root

### AWS (`aws/`)
- S3 sync with Vault authentication for STG/PROD
- Lambda build and deployment orchestration

### Common (`common/`)
- Shared pre-commit jobs and semantic PR checks
- Global variables (registries, AWS, Vault, SonarQube)
- Documentation deployment (GitLab Pages, FumaDoCs)

### Regulatory (`regulatory/`)
- Compliance-focused release creation workflows

### Native Config (`native_config/`)
- Configuration versioning and environment/jurisdiction copying

## Architecture

All pipelines are Docker-first, running in containers with pinned tool versions. They integrate with:
- **Artifactory** - Internal Docker registry and Rust crate hosting
- **HashiCorp Vault** - Secrets and credential management
- **AWS** - ECR, S3, Lambda infrastructure
- **SonarQube** - Code quality metrics
- **NexusIQ** - Supply chain security scanning

## Typical Pipeline Flow

1. **Pre-commit validation** - File formatting, YAML sorting, linting
2. **Build & test** - Language-specific compilation and test execution
3. **Security scanning** - Dependency audits, SonarQube, NexusIQ
4. **Tagging** - Automatic semantic versioning
5. **Publish** - Docker image push to Artifactory
6. **Promotion** - Multi-stage deployment (build → RC → release)

## Usage

Projects include specific pipeline templates via GitLab's `include:` directive, inheriting standardized jobs and extending with project-specific configuration.

## Recent Focus

Active development on Rust PaaS-specific build and tag pipelines, improving deployment workflows for Platform-as-a-Service environments.
