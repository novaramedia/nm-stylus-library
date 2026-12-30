#!/usr/bin/env node
/**
 * Validation Script for Variables Synchronization
 * 
 * This script validates that variables.styl and variables.js
 * are properly synchronized with variables.json
 */

const fs = require('fs');
const path = require('path');
const { generateStylusContent, generateJavaScriptContent, generatePalette, PALETTES } = require('./build-variables');

const VARIABLES_JSON_PATH = path.join(__dirname, '../variables.json');
const VARIABLES_STYL_PATH = path.join(__dirname, '../variables.styl');
const VARIABLES_JS_PATH = path.join(__dirname, '../variables.js');

function validateSynchronization() {
  try {
    console.log('Validating variable synchronization...\n');

    // Check if all files exist
    const files = [
      { path: VARIABLES_JSON_PATH, name: 'variables.json' },
      { path: VARIABLES_STYL_PATH, name: 'variables.styl' },
      { path: VARIABLES_JS_PATH, name: 'variables.js' }
    ];

    for (const file of files) {
      if (!fs.existsSync(file.path)) {
        console.error(`Missing file: ${file.name}`);
        process.exit(1);
      }
    }
    console.log('All required files exist');

    // Load variables.json
    const variablesJson = JSON.parse(fs.readFileSync(VARIABLES_JSON_PATH, 'utf8'));
    
    // Test: Check if Stylus file contains expected breakpoint variables
    const stylusContent = fs.readFileSync(VARIABLES_STYL_PATH, 'utf8');
    
    for (const [key, value] of Object.entries(variablesJson.breakpoints)) {
      const expectedLine = `$breakpoint-${key} = ${value}px`;
      if (!stylusContent.includes(expectedLine)) {
        console.error(`Stylus missing breakpoint: ${expectedLine}`);
        process.exit(1);
      }
    }
    console.log('Stylus breakpoint variables are synchronized');

    // Helper function: Convert camelCase to kebab-case (matches build-variables.js)
    function camelToKebab(str) {
      return str
        .replace(/([a-z])([A-Z])/g, '$1-$2')  // lowercase letter followed by uppercase letter
        .replace(/([a-zA-Z])([0-9])/g, '$1-$2')  // letter followed by digit
        .toLowerCase();
    }

    // Test: Check if Stylus file contains expected color CSS custom properties
    for (const [key, value] of Object.entries(variablesJson.colors)) {
      const cssVar = camelToKebab(key);
      const expectedLine = `--color-${cssVar}: ${value}`;
      if (!stylusContent.includes(expectedLine)) {
        console.error(`Stylus missing color variable: ${expectedLine}`);
        process.exit(1);
      }
    }
    console.log('Stylus color variables are synchronized');

    // Test: Check if Stylus file contains expected container variables
    for (const [key, value] of Object.entries(variablesJson.layout).filter(([k]) => k.startsWith('container'))) {
      const expectedLine = `$${camelToKebab(key)} = ${value}`;
      if (!stylusContent.includes(expectedLine)) {
        console.error(`Stylus missing container variable: ${expectedLine}`);
        process.exit(1);
      }
    }
    console.log('Stylus container variables are synchronized');

    // Test: Check if JavaScript file can be required/imported
    const jsContent = fs.readFileSync(VARIABLES_JS_PATH, 'utf8');
    
    // Basic syntax check for JavaScript
    if (!jsContent.includes('export const variables = {')) {
      console.error('JavaScript file missing main export');
      process.exit(1);
    }

    if (!jsContent.includes('export const cssVariableNames = {')) {
      console.error('JavaScript file missing CSS variable names export');
      process.exit(1);
    }

    if (!jsContent.includes('export default variables;')) {
      console.error('JavaScript file missing default export');
      process.exit(1);
    }
    console.log('JavaScript file has correct exports');

    // Test: Check if JavaScript contains all expected color values
    for (const [key, value] of Object.entries(variablesJson.colors)) {
      const expectedLine = `${key}: '${value}',`;
      if (!jsContent.includes(expectedLine)) {
        console.error(`JavaScript missing color: ${expectedLine}`);
        process.exit(1);
      }
    }
    console.log('JavaScript color variables are synchronized');

    // Test: Check if JavaScript contains breakpoints as integers
    for (const [key, value] of Object.entries(variablesJson.breakpoints)) {
      const expectedLine = `${key}: ${value},`;
      if (!jsContent.includes(expectedLine)) {
        console.error(`JavaScript missing breakpoint: ${expectedLine}`);
        process.exit(1);
      }
    }
    console.log('JavaScript breakpoint variables are synchronized');

    // Test: Check if JavaScript contains transitions as integers
    for (const [key, value] of Object.entries(variablesJson.transitions)) {
      const expectedLine = `${key}: ${value},`;
      if (!jsContent.includes(expectedLine)) {
        console.error(`JavaScript missing transition: ${expectedLine}`);
        process.exit(1);
      }
    }
    console.log('JavaScript transition variables are synchronized');

    // Test: Check the generated files are exactly what variables.json produces
    if (stylusContent !== generateStylusContent(variablesJson) || jsContent !== generateJavaScriptContent(variablesJson)) {
      console.error('Generated files are out of date - run "npm run build:variables"');
      process.exit(1);
    }
    console.log('Generated files match variables.json exactly');

    // Test: Check the same for each optional palette
    for (const name of Object.keys(PALETTES)) {
      for (const [file, content] of Object.entries(generatePalette(name))) {
        if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== content) {
          console.error(`${path.relative(process.cwd(), file)} is out of date - run "npm run build:variables"`);
          process.exit(1);
        }
      }
    }
    console.log('Generated palettes match their JSON exactly');

    // Test: Check file timestamps (generated files should be newer or same age as JSON)
    const jsonStats = fs.statSync(VARIABLES_JSON_PATH);
    const stylusStats = fs.statSync(VARIABLES_STYL_PATH);
    const jsStats = fs.statSync(VARIABLES_JS_PATH);

    if (stylusStats.mtime < jsonStats.mtime) {
      console.warn('variables.styl is older than variables.json - consider running build:variables');
    }

    if (jsStats.mtime < jsonStats.mtime) {
      console.warn('variables.js is older than variables.json - consider running build:variables');
    }

    console.log('\nAll synchronization checks passed!');
    console.log('variables.json <-> variables.styl: synchronized');
    console.log('variables.json <-> variables.js: synchronized');
    
  } catch (error) {
    console.error('\nValidation failed:', error.message);
    process.exit(1);
  }
}

// Run validation if called directly
if (require.main === module) {
  validateSynchronization();
}

module.exports = { validateSynchronization };