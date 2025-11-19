#!/usr/bin/env node

/**
 * This script generates a versions.json file containing project names,
 * versions, and folder names for all functions in the monorepo.
 */

const fs = require('fs');
const path = require('path');

// Configuration
const FUNCTIONS_DIR = 'functions';
const OUTPUT_FILE = 'versions.json';

// Utility to check if directory exists
function directoryExists(dirPath) {
  try {
    return fs.statSync(dirPath).isDirectory();
  } catch (err) {
    return false;
  }
}

// Main function
function generateVersionsJson() {
  console.log('Generating versions.json...');

  try {
    const functionsPath = path.join(process.cwd(), FUNCTIONS_DIR);

    if (!directoryExists(functionsPath)) {
      console.error(`Error: Functions directory '${FUNCTIONS_DIR}' not found!`);
      process.exit(1);
    }

    let functionFolders;
    try {
      functionFolders = fs.readdirSync(functionsPath)
        .filter(item => directoryExists(path.join(functionsPath, item)));

      if (functionFolders.length === 0) {
        console.warn(`Warning: No function folders found in ${FUNCTIONS_DIR}`);
      }
    } catch (err) {
      console.error(`Error reading functions directory: ${err.message}`);
      process.exit(1);
    }

    // Object to store function data
    const versions = {};

    // Process each function folder
    functionFolders.forEach(folderName => {
      const folderPath = path.join(functionsPath, folderName);
      const projectJsonPath = path.join(folderPath, 'project.json');

      if (fs.existsSync(projectJsonPath)) {
        try {
          const fileContent = fs.readFileSync(projectJsonPath, 'utf8');

          // Check for empty file
          if (!fileContent.trim()) {
            console.error(`Error: ${projectJsonPath} is empty`);
            return;
          }

          const projectJson = JSON.parse(fileContent);
          const projectName = projectJson.name;
          const version = projectJson.version;

          if (!projectName) {
            console.warn(`Warning: Missing project name in ${projectJsonPath}`);
            return;
          }

          if (!version) {
            console.warn(`Warning: Missing version in ${projectJsonPath} for project ${projectName}`);
            return;
          }

          if (version === '0.0.0') {
            console.warn(`Warning: Project ${projectName} has version 0.0.0, skipping`);
            return;
          }

          versions[projectName] = {
            version,
            folder: folderName
          };
          console.log(`Found project ${projectName} in folder ${folderName} with version ${version}`);
        } catch (err) {
          console.error(`Error parsing project.json for ${folderName}: ${err.message}`);
        }
      } else {
        console.warn(`Warning: No project.json found for ${folderName}`);
      }
    });

    // Check if any versions were found
    if (Object.keys(versions).length === 0) {
      console.warn('Warning: No valid versioned projects found. versions.json will be empty.');
    }

    // Write the versions.json file
    try {
      fs.writeFileSync(OUTPUT_FILE, JSON.stringify(versions, null, 2));
      console.log(`Generated ${OUTPUT_FILE} with ${Object.keys(versions).length} projects`);
      console.log('Content:');
      console.log(JSON.stringify(versions, null, 2));
    } catch (err) {
      console.error(`Error writing ${OUTPUT_FILE}: ${err.message}`);
      process.exit(1);
    }

    return versions;
  } catch (err) {
    console.error(`Unexpected error: ${err.message}`);
    process.exit(1);
  }
}

// Run the generator
generateVersionsJson();
