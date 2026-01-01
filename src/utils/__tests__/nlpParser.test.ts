import { describe, it, expect } from 'vitest';
import { parseTaskInput } from '../nlpParser';
import { extractTags } from '../tagParser';

describe('NLP Parser', () => {
  describe('parseTaskInput', () => {
    it('should extract title from simple input', () => {
      const result = parseTaskInput('Buy milk');
      expect(result.title).toBe('Buy milk');
      expect(result.dueDate).toBeNull();
      expect(result.tagNames).toEqual([]);
      expect(result.reminderTime).toBeNull();
    });

    it('should extract tags from input', () => {
      const result = parseTaskInput('Buy milk #grocery #urgent');
      expect(result.title).toBe('Buy milk');
      expect(result.tagNames).toEqual(['grocery', 'urgent']);
    });

    it('should extract date from input', () => {
      const result = parseTaskInput('Meeting tomorrow');
      expect(result.title).toBe('Meeting');
      expect(result.dueDate).toBeInstanceOf(Date);
    });

    it('should extract reminder time', () => {
      const result = parseTaskInput('Call mom remind me at 3pm');
      expect(result.title).toBe('Call mom');
      expect(result.reminderTime).toBeInstanceOf(Date);
    });

    it('should handle complex input with multiple elements', () => {
      const result = parseTaskInput('Buy milk tomorrow #grocery remind me at 9am');
      expect(result.title).toBe('Buy milk');
      expect(result.dueDate).toBeInstanceOf(Date);
      expect(result.tagNames).toContain('grocery');
      expect(result.reminderTime).toBeInstanceOf(Date);
    });

    it('should handle Chinese input', () => {
      const result = parseTaskInput('买牛奶 #杂货');
      expect(result.title).toBe('买牛奶');
      expect(result.tagNames).toContain('杂货');
    });

    it('should handle hyphenated tags', () => {
      const result = parseTaskInput('Task #high-priority');
      expect(result.tagNames).toContain('high-priority');
    });
  });
});

describe('Tag Parser', () => {
  describe('extractTags', () => {
    it('should extract single tag', () => {
      const result = extractTags('Task #urgent');
      expect(result.extractedTags).toEqual(['urgent']);
      expect(result.cleanText).toBe('Task');
    });

    it('should extract multiple tags', () => {
      const result = extractTags('Task #urgent #work #important');
      expect(result.extractedTags).toEqual(['urgent', 'work', 'important']);
      expect(result.cleanText).toBe('Task');
    });

    it('should handle tags with hyphens', () => {
      const result = extractTags('Task #high-priority');
      expect(result.extractedTags).toEqual(['high-priority']);
    });

    it('should handle Chinese tags', () => {
      const result = extractTags('任务 #重要 #工作');
      expect(result.extractedTags).toEqual(['重要', '工作']);
      expect(result.cleanText).toBe('任务');
    });

    it('should handle input without tags', () => {
      const result = extractTags('Just a normal task');
      expect(result.extractedTags).toEqual([]);
      expect(result.cleanText).toBe('Just a normal task');
    });
  });
});
