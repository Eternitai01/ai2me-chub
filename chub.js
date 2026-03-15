#!/usr/bin/env node

/**
 * Chub CLI: Versioned API Documentation for AI Agents
 * 
 * Usage:
 *   chub search <query>                 - Search available docs
 *   chub get <id> [--lang py|js]        - Fetch docs by ID
 *   chub annotate <id> <note>           - Add note to docs
 *   chub annotate <id> --clear          - Remove annotations
 *   chub annotate --list                - List all annotations
 *   chub feedback <id> <up|down>        - Vote on doc quality
 */

const fs = require('fs');
const path = require('path');

const DOCS_DIR = path.join(__dirname, 'api-docs');
const ANNOTATIONS_FILE = path.join(__dirname, '.annotations.json');

// Load annotations
function loadAnnotations() {
  try {
    return JSON.parse(fs.readFileSync(ANNOTATIONS_FILE, 'utf8'));
  } catch {
    return {};
  }
}

// Save annotations
function saveAnnotations(annotations) {
  fs.writeFileSync(ANNOTATIONS_FILE, JSON.stringify(annotations, null, 2));
}

// List all available docs
function listDocs() {
  const files = fs.readdirSync(DOCS_DIR);
  const docs = files
    .filter(f => f.endsWith('.md'))
    .map(f => f.replace('.md', ''));
  
  return docs;
}

// Search docs
function search(query) {
  const docs = listDocs();
  if (!query) {
    console.log('Available docs:');
    docs.forEach(doc => console.log(`  ${doc}`));
    return;
  }

  const results = docs.filter(doc => 
    doc.toLowerCase().includes(query.toLowerCase())
  );

  if (results.length === 0) {
    console.log(`No docs found matching "${query}"`);
    return;
  }

  console.log(`Found ${results.length} doc(s):`);
  results.forEach(doc => console.log(`  ${doc}`));
}

// Get doc by ID
function getDoc(id, lang = null) {
  const filePath = path.join(DOCS_DIR, `${id}.md`);
  
  if (!fs.existsSync(filePath)) {
    console.error(`Doc not found: ${id}`);
    process.exit(1);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const annotations = loadAnnotations();
  const annotation = annotations[id];

  console.log(`\n=== ${id} ===\n`);
  console.log(content);

  if (annotation) {
    console.log(`\n--- ANNOTATION (last updated: ${annotation.updated_at}) ---`);
    console.log(annotation.note);
  }
}

// Annotate doc
function annotate(id, note = null, options = {}) {
  const annotations = loadAnnotations();

  if (options.clear) {
    delete annotations[id];
    saveAnnotations(annotations);
    console.log(`Annotation removed for: ${id}`);
    return;
  }

  if (options.list) {
    if (Object.keys(annotations).length === 0) {
      console.log('No annotations found');
      return;
    }
    console.log('Annotations:');
    Object.entries(annotations).forEach(([id, data]) => {
      console.log(`\n${id}:`);
      console.log(`  Note: ${data.note}`);
      console.log(`  Updated: ${data.updated_at}`);
      console.log(`  Votes: ${data.feedback || 0}`);
    });
    return;
  }

  if (!note) {
    console.error('Note text required (or use --clear to remove)');
    process.exit(1);
  }

  annotations[id] = {
    note,
    updated_at: new Date().toISOString(),
    feedback: (annotations[id]?.feedback || 0)
  };

  saveAnnotations(annotations);
  console.log(`Annotation added for: ${id}`);
}

// Feedback (upvote/downvote)
function feedback(id, direction) {
  const annotations = loadAnnotations();
  
  if (!annotations[id]) {
    annotations[id] = { note: '', feedback: 0, updated_at: new Date().toISOString() };
  }

  if (direction === 'up') {
    annotations[id].feedback = (annotations[id].feedback || 0) + 1;
    console.log(`Upvoted: ${id} (total votes: ${annotations[id].feedback})`);
  } else if (direction === 'down') {
    annotations[id].feedback = (annotations[id].feedback || 0) - 1;
    console.log(`Downvoted: ${id} (total votes: ${annotations[id].feedback})`);
  } else {
    console.error('Invalid direction: use "up" or "down"');
    process.exit(1);
  }

  saveAnnotations(annotations);
}

// Main CLI
const args = process.argv.slice(2);
const command = args[0];

switch (command) {
  case 'search':
    search(args[1]);
    break;
  case 'get':
    getDoc(args[1], args[2] === '--lang' ? args[3] : null);
    break;
  case 'annotate':
    if (args[1] === '--list') {
      annotate(null, null, { list: true });
    } else if (args[2] === '--clear') {
      annotate(args[1], null, { clear: true });
    } else {
      annotate(args[1], args.slice(2).join(' '));
    }
    break;
  case 'feedback':
    feedback(args[1], args[2]);
    break;
  case 'help':
  case '--help':
  case '-h':
    console.log(`
Chub: Versioned API Documentation for AI Agents

Usage:
  chub search [query]              - Search available docs
  chub get <id> [--lang py|js]     - Fetch docs by ID
  chub annotate <id> <note>        - Add note to docs
  chub annotate <id> --clear       - Remove annotations
  chub annotate --list             - List all annotations
  chub feedback <id> <up|down>     - Vote on doc quality

Examples:
  chub search billing              - Search for billing docs
  chub get dante-billing --lang py - Get Python version of Dante API docs
  chub annotate dante-billing "Webhook signature verification required"
  chub feedback dante-billing up   - Upvote these docs
    `);
    break;
  default:
    console.log('Usage: chub [search|get|annotate|feedback|help]');
    process.exit(1);
}
