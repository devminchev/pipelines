#!/usr/bin/env node

/**
 * This script builds Docker images for all functions using the versions.json file.
 * It will build and push images with semantic versions or fall back to the commit SHA.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Configuration
const VERSIONS_FILE = 'versions.json';
const DEFAULT_TAG = process.env.CI_COMMIT_SHA || 'latest';

// Utility to execute commands and log output
function runCommand(command) {
  console.log(`Running: ${command}`);
  try {
    const output = execSync(command, { stdio: 'inherit' });
    return true;
  } catch (error) {
    console.error(`Command failed with exit code ${error.status || 'unknown'}`);
    return false;
  }
}

// Validate environment variables
function validateEnvironment() {
  // Check if we have CI_COMMIT_SHA when running in CI environment
  if (process.env.CI && !process.env.CI_COMMIT_SHA) {
    console.warn('Warning: CI_COMMIT_SHA environment variable is not set. Using "latest" as fallback tag.');
  }
}

// Main function to build docker images
function buildDockerImages() {
  console.log('Building Docker images for all functions...');

  try {
    // Validate environment
    validateEnvironment();

    // Check if versions.json exists
    if (!fs.existsSync(VERSIONS_FILE)) {
      console.error(`Error: ${VERSIONS_FILE} not found. Semantic versioning job failed or did not produce the versions file.`);
      process.exit(1);
    }

    let fileContent;
    try {
      fileContent = fs.readFileSync(VERSIONS_FILE, 'utf8');

      // Check for empty file
      if (!fileContent.trim()) {
        console.error(`Error: ${VERSIONS_FILE} is empty`);
        process.exit(1);
      }
    } catch (error) {
      console.error(`Error reading ${VERSIONS_FILE}: ${error.message}`);
      process.exit(1);
    }

    // Parse versions.json
    let versionsData;
    try {
      versionsData = JSON.parse(fileContent);

      // Validate structure
      if (typeof versionsData !== 'object' || versionsData === null) {
        console.error(`Error: ${VERSIONS_FILE} does not contain a valid object`);
        process.exit(1);
      }

      if (Object.keys(versionsData).length === 0) {
        console.warn(`Warning: ${VERSIONS_FILE} contains no projects to build`);
      }
    } catch (error) {
      console.error(`Error parsing ${VERSIONS_FILE}: ${error.message}`);
      process.exit(1);
    }

    console.log('Found versions.json:');
    console.log(JSON.stringify(versionsData, null, 2));

    // Track results
    let successful = 0;
    let failed = 0;

    // Process each project
    for (const projectName in versionsData) {
      const projectData = versionsData[projectName];
      console.log(`\nProcessing project: ${projectName}...`);

      // Validate project data
      if (!projectData || typeof projectData !== 'object') {
        console.error(`Error: Invalid project data for ${projectName}`);
        failed++;
        continue;
      }

      // Extract version and folder
      const { version, folder } = projectData;

      if (!folder) {
        console.warn(`Warning: No folder specified for ${projectName}, skipping`);
        failed++;
        continue;
      }

      const tag = version || DEFAULT_TAG;

      console.log(`Building Docker image for ${projectName} (folder: ${folder}) with tag: ${tag}`);

      // Build Docker image using correct NX syntax with --configuration flag
      let buildSuccess = runCommand(`TAG=${tag} yarn nx run ${projectName}:docker --configuration=production`);

      if (buildSuccess) {
        console.log(`Successfully built image for ${projectName} with tag ${tag}`);

        // Push the image
        let pushSuccess = runCommand(`TAG=${tag} yarn nx run ${projectName}:docker-push`);

        if (pushSuccess) {
          console.log(`Successfully pushed image for ${projectName} with tag ${tag}`);
          successful++;
        } else {
          console.error(`Failed to push image for ${projectName}`);
          failed++;
        }
      } else {
        console.error(`Failed to build image for ${projectName}`);
        failed++;
      }
    }

    // Print summary
    console.log('\n===== BUILD SUMMARY =====');
    console.log(`Total projects: ${Object.keys(versionsData).length}`);
    console.log(`Successfully built and pushed: ${successful}`);
    console.log(`Failed: ${failed}`);

    if (failed > 0) {
      console.error(`${failed} projects failed to build or push`);
      process.exit(1);
    }

    console.log('All Docker images built and pushed successfully');
  } catch (error) {
    console.error(`Unexpected error: ${error.message}`);
    process.exit(1);
  }
}

// Run the builder
buildDockerImages();
