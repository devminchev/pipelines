# Generic Pipeline Usage Example

To use the generic NW-Apps pipeline in your repository, follow these steps:

## 1. Include the pipeline files in your `.gitlab-ci.yml`

```yaml
include:
  # Include other pipeline files as needed
  - project: excite/native/templates/pipelines
    ref: main
    file: common/vars.gitlab-ci.yml

  - project: excite/native/templates/pipelines
    ref: main
    file: common/jobs.gitlab-ci.yml

  # Include the NW-Apps deployment pipeline
  - project: excite/native/templates/pipelines
    ref: main
    file: nw-apps/deploy.static.gitlab-ci.yml

  # Optional: Include the SSH test pipeline
  - project: excite/native/templates/pipelines
    ref: main
    file: nw-apps/ssh-test.gitlab-ci.yml
```

## 2. Configure Application-Specific Variables

Define your application-specific variables in the `variables` section of your `.gitlab-ci.yml`:

```yaml
variables:
  # Repository name (used to construct the path /home/deployer/apps/{REPO_NAME})
  REPO_NAME: "your-repo-name"

  # Deployment configuration
  APP_WWW_FOLDER: "your-www-folder"

  # Build configuration
  APP_BUILD_COMMAND: "npm run build" # or any other build command
  APP_DIST_FOLDER: "dist" # output folder of your build
  APP_ASSETS_FOLDER: "assets" # your assets folder

  # Optional: Override the copy commands if your app has a different structure
  # APP_COPY_COMMANDS: "sudo cp -r $APP_REPO_PATH/$APP_DIST_FOLDER/* /var/www/html/$APP_WWW_FOLDER/"

  # Optional: For the SSH test
  APP_TEST_COMMAND: "ls -la $APP_REPO_PATH"
```

## 3. Variable Descriptions

| Variable | Description | Default |
|----------|-------------|---------|
| `REPO_NAME` | Name of your repository - used to construct the full path on the server | "native-jira-automation-frontend" |
| `APP_WWW_FOLDER` | Folder in `/var/www/html/` where your app will be deployed | "njaui" |
| `APP_BUILD_COMMAND` | Command to build your application | "bun run build" |
| `APP_DIST_FOLDER` | Folder containing build output | "dist" |
| `APP_ASSETS_FOLDER` | Folder containing static assets | "assets" |
| `APP_COPY_COMMANDS` | Custom commands to copy files after build | Copy commands using the variables above |
| `APP_TEST_COMMAND` | Command to run during SSH testing | "ls -la" |

**Note:** The full repository path will be constructed as `/home/deployer/apps/${REPO_NAME}`.

## 4. Example Full Configuration

Here's a complete example of a `.gitlab-ci.yml` file for a React application:

```yaml
include:
  - project: excite/native/templates/pipelines
    ref: main
    file: common/vars.gitlab-ci.yml
  - project: excite/native/templates/pipelines
    ref: main
    file: common/jobs.gitlab-ci.yml
  - project: excite/native/templates/pipelines
    ref: main
    file: nw-apps/deploy.gitlab-ci.yml

variables:
  REPO_NAME: "my-react-app"
  APP_WWW_FOLDER: "react-app"
  APP_BUILD_COMMAND: "npm run build"
  APP_DIST_FOLDER: "build"
  APP_ASSETS_FOLDER: "public"

stages:
  - build-and-test
  - deploy

# Add any additional jobs specific to your project here
```
