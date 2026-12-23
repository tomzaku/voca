-- One example conversation per word, shared by every learner: the "Conversation"
-- half of Learn with AI. Generating one costs an AI call, and a conversation
-- using "collider" is as good for one learner as the next, so it's made once
-- and reused — until someone asks for a new one, which replaces it.
--
-- `word` is the lowercased word; `text` is the model's "A: …\nB: …" script,
-- parsed on the client.

create table if not exists word_dialogues (
  word text primary key,
  text text not null,
  created_at timestamptz not null default now()
);

-- RLS on with no policies: only the service role (edge function) can touch it,
-- so clients can't write their own text into everyone's conversation.
alter table word_dialogues enable row level security;
