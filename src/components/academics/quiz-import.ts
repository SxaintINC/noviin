// ── QUESTION IMPORT ───────────────────────────────────────────────────────────
// Turns pasted text or a CSV file into draft questions. Two formats are
// accepted, because that covers what teachers actually have to hand: a typed
// document and an exported spreadsheet.
//
// Plain text, one blank line between questions:
//
//   1. What is 3/4 of 80?
//   A. 60
//   B. 50
//   C. 40
//   D. 30
//   Answer: A
//   Marks: 2
//
// CSV (header optional), one question per row:
//
//   question,option a,option b,option c,option d,answer,marks
//
// The answer can be the letter (A–D) or the full option text.

export type ImportedQuestion = {
  question: string;
  options: string[];
  answer: string;
  marks: number;
};

const OPTION_LINE = /^\s*\(?([A-Ha-h])[).:-]\s*(.+)$/;
const ANSWER_LINE = /^\s*(?:answer|ans|correct)\s*[:=-]\s*(.+)$/i;
const MARKS_LINE = /^\s*(?:marks?|points?|score)\s*[:=-]\s*(\d+(?:\.\d+)?)$/i;
const NUMBERING = /^\s*(?:Q(?:uestion)?\s*)?\d{1,3}\s*[).:-]\s*/i;

/** "A" / "a" / "(A)" / "Option B" → "B". Anything else is left alone. */
function answerValue(raw: string, options: string[]): string {
  const text = raw.trim().replace(/^["']|["']$/g, "");
  const letter = text.match(/^\(?([A-Ha-h])\)?$/);
  if (letter) {
    const index = letter[1].toUpperCase().charCodeAt(0) - 65;
    return options[index] ?? "";
  }
  return options.find((option) => option.toLowerCase() === text.toLowerCase()) ?? text;
}

function normalise(question: string, options: string[], rawAnswer: string, marks: string | number | undefined): ImportedQuestion | null {
  const cleaned = options.map((option) => option.trim());
  const answer = answerValue(rawAnswer, cleaned);
  if (!question.trim() || cleaned.filter(Boolean).length < 2 || !answer) return null;
  const parsedMarks = Number(marks);
  return {
    question: question.trim(),
    options: cleaned,
    answer,
    marks: Number.isFinite(parsedMarks) && parsedMarks > 0 ? parsedMarks : 1,
  };
}

/** Parse the "typed document" format. */
function parseText(source: string): ImportedQuestion[] {
  const found: ImportedQuestion[] = [];
  let question = "";
  let options: string[] = [];
  let answer = "";
  let marks = "1";

  const flush = () => {
    const built = normalise(question, options, answer, marks);
    if (built) found.push(built);
    question = "";
    options = [];
    answer = "";
    marks = "1";
  };

  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const answerMatch = line.match(ANSWER_LINE);
    if (answerMatch) {
      answer = answerMatch[1];
      continue;
    }
    const marksMatch = line.match(MARKS_LINE);
    if (marksMatch) {
      marks = marksMatch[1];
      continue;
    }
    const optionMatch = line.match(OPTION_LINE);
    if (optionMatch && question) {
      options.push(optionMatch[2]);
      continue;
    }
    // A new numbered question ends the one before it.
    if (NUMBERING.test(line) && question) flush();
    question = line.replace(NUMBERING, "").trim();
  }
  flush();
  return found;
}

/** Split one CSV row, honouring double quotes around a field. */
function csvCells(row: string): string[] {
  const cells: string[] = [];
  let value = "";
  let quoted = false;
  for (let i = 0; i < row.length; i += 1) {
    const char = row[i];
    if (quoted) {
      if (char === '"' && row[i + 1] === '"') {
        value += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        value += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      cells.push(value);
      value = "";
    } else {
      value += char;
    }
  }
  cells.push(value);
  return cells.map((cell) => cell.trim());
}

function parseCsv(source: string): ImportedQuestion[] {
  const rows = source
    .split(/\r?\n/)
    .map((row) => row.trim())
    .filter(Boolean)
    .map(csvCells);
  if (!rows.length) return [];

  const looksLikeHeader = rows[0].some((cell) => /^(question|options?|answer|marks?)$/i.test(cell));
  const body = looksLikeHeader ? rows.slice(1) : rows;

  return body
    .map((cells) => {
      const [question, ...rest] = cells;
      if (cells.length < 4) return null;
      const marks = rest.length >= 5 ? rest[rest.length - 1] : undefined;
      const answer = rest.length >= 5 ? rest[rest.length - 2] : rest[rest.length - 1];
      const options = rest.slice(0, rest.length >= 5 ? rest.length - 2 : rest.length - 1);
      return normalise(question ?? "", options, answer ?? "", marks);
    })
    .filter((question): question is ImportedQuestion => Boolean(question));
}

/** Read whichever format the text looks like. */
export function parseQuestions(source: string): ImportedQuestion[] {
  const text = source.trim();
  if (!text) return [];
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const looksCsv = firstLine.includes(",") && !ANSWER_LINE.test(firstLine);
  return looksCsv ? parseCsv(text) : parseText(text);
}
