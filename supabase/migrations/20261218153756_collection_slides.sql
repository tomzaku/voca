-- How a collection's slide deck unfolds, set by its owner in the deck itself:
-- the order the parts of a word's slide appear in (picture, word, meaning,
-- examples, synonyms, antonyms, concept check questions), how many of each,
-- and per-word flows for the words that need something different. Null until
-- the owner changes anything — the deck's default flow. Shape and limits are
-- enforced by the `collections` function (_shared/slides.ts).
alter table collections add column if not exists slides jsonb;

-- Concept check questions for a word — the yes/no questions a teacher asks to
-- see whether a class has really understood it ("Does the thing belong to
-- you?" for "borrow"). Generated on first request by the `word` function's
-- GET /word/ccq and shared by everyone after that, like word_usage.
create table if not exists word_ccq (
  word       text primary key references word_cache (word) on delete cascade,
  questions  jsonb not null default '[]',  -- [{ question, answer }]
  created_at timestamptz not null default now()
);

-- RLS on with no policies: only the service role touches it.
alter table word_ccq enable row level security;
