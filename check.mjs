#!/usr/bin/env node
import { readFileSync } from 'node:fs';

function load(path) {
  try {
    const root = JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
    const messages = new Map();
    function visit(value, pointer) {
      if (pointer && typeof value === 'string') {
        messages.set(pointer, value);
        return;
      }
      if (!value || typeof value !== 'object' || Array.isArray(value)) {
        throw new Error('Expected a message object at ' + (pointer || '(root)'));
      }
      // Record groups too, including empty groups.
      messages.set(pointer, null);
      for (const [key, child] of Object.entries(value)) {
        visit(child, pointer + '/' + key.replaceAll('~', '~0').replaceAll('/', '~1'));
      }
    }
    visit(root, '');
    return messages;
  } catch (error) {
    throw new Error(path + ': ' + error.message);
  }
}

function placeholders(message) {
  return [...new Set(message.match(/\{\{\s*[A-Za-z_][\w.]*\s*\}\}/g)?.map(token => token.slice(2, -2).trim()))].sort();
}

function compare(source, translation) {
  const issues = [];
  for (const [key, original] of source) {
    if (!translation.has(key)) {
      issues.push('Missing ' + key);
      continue;
    }
    const translated = translation.get(key);
    if (typeof original !== typeof translated) {
      issues.push('Type mismatch ' + key);
    } else if (original !== null) {
      const expected = placeholders(original);
      const actual = placeholders(translated);
      if (expected.join(',') !== actual.join(',')) {
        issues.push('Placeholders ' + key + ': expected ' + JSON.stringify(expected) + ', found ' + JSON.stringify(actual));
      }
    }
  }
  for (const key of translation.keys()) {
    if (!source.has(key)) issues.push('Extra ' + key);
  }
  return issues;
}

const paths = process.argv.slice(2);
try {
  if (paths.length !== 2) throw new Error('Usage: node check.mjs SOURCE.json TRANSLATION.json');
  const issues = compare(load(paths[0]), load(paths[1]));
  console.log(issues.length ? issues.join('\n') : 'OK');
  process.exitCode = issues.length ? 1 : 0;
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
