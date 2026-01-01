import { Tag } from '../types';
import { nanoid } from 'nanoid';

/**
 * Parsed input result containing clean text and extracted tags
 */
interface ParsedInput {
  cleanText: string;
  extractedTags: string[];
}

/**
 * Extract hashtags from text
 *
 * Supports:
 * - English tags: #work, #urgent
 * - Hyphenated tags: #high-priority
 * - Chinese tags: #工作, #重要
 *
 * @param text - Input text containing hashtags
 * @returns Object with clean text (tags removed) and array of extracted tag names
 *
 * @example
 * extractTags("Buy milk #shopping #urgent")
 * // Returns: { cleanText: "Buy milk", extractedTags: ["shopping", "urgent"] }
 */
export function extractTags(text: string): ParsedInput {
  // Pattern matches: #tag, #tag-name, #中文标签
  // \w matches [a-zA-Z0-9_]
  // \u4e00-\u9fa5 matches Chinese characters
  const tagPattern = /#([\w\u4e00-\u9fa5][\w\u4e00-\u9fa5-]*)/g;
  const matches = Array.from(text.matchAll(tagPattern));

  const extractedTags = matches.map((m) => m[1]);

  // Remove tags from text and clean up extra spaces
  const cleanText = text.replace(tagPattern, '').replace(/\s+/g, ' ').trim();

  return { cleanText, extractedTags };
}

/**
 * Convert tag names to Tag objects
 *
 * Creates new tags or uses existing ones from the store.
 * New tags get randomly assigned colors from a curated palette.
 *
 * @param tagNames - Array of tag names to convert
 * @param existingTags - Existing tags from the store (for reuse)
 * @returns Array of Tag objects
 */
export function createTagObjects(tagNames: string[], existingTags: Tag[]): Tag[] {
  return tagNames.map((name) => {
    // Case-insensitive search for existing tag
    const existing = existingTags.find((t) => t.name.toLowerCase() === name.toLowerCase());

    if (existing) return existing;

    // Create new tag with random color
    return {
      id: nanoid(),
      name,
      color: generateTagColor(),
    };
  });
}

/**
 * Generate a random color for a new tag
 *
 * Colors are selected from a curated palette of 16 vibrant colors
 * that work well for labels and tags.
 *
 * @returns Hex color code
 */
function generateTagColor(): string {
  const colors = [
    '#dc2626', // Red
    '#ea580c', // Orange
    '#d97706', // Amber
    '#ca8a04', // Yellow
    '#65a30d', // Lime
    '#16a34a', // Green
    '#059669', // Emerald
    '#0d9488', // Teal
    '#0891b2', // Cyan
    '#0284c7', // Sky
    '#2563eb', // Blue
    '#4f46e5', // Indigo
    '#7c3aed', // Violet
    '#9333ea', // Purple
    '#c026d3', // Fuchsia
    '#db2777', // Pink
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}
