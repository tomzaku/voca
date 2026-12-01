// The on-device voices, kept free of imports so Node scripts
// (scripts/voice-samples.mjs) can load the same list the app offers.

export interface TtsVoice {
  id: string;
  name: string;
  language: string;
  accent: string;
  gender: 'Female' | 'Male';
  grade: string;
}

export const KOKORO_VOICES: TtsVoice[] = [
  { id: 'af_heart', name: 'Heart', language: 'en-us', accent: 'American', gender: 'Female', grade: 'A' },
  { id: 'af_bella', name: 'Bella', language: 'en-us', accent: 'American', gender: 'Female', grade: 'A-' },
  { id: 'af_nicole', name: 'Nicole', language: 'en-us', accent: 'American', gender: 'Female', grade: 'B-' },
  { id: 'af_aoede', name: 'Aoede', language: 'en-us', accent: 'American', gender: 'Female', grade: 'C+' },
  { id: 'af_kore', name: 'Kore', language: 'en-us', accent: 'American', gender: 'Female', grade: 'C+' },
  { id: 'af_sarah', name: 'Sarah', language: 'en-us', accent: 'American', gender: 'Female', grade: 'C+' },
  { id: 'af_nova', name: 'Nova', language: 'en-us', accent: 'American', gender: 'Female', grade: 'C' },
  { id: 'af_alloy', name: 'Alloy', language: 'en-us', accent: 'American', gender: 'Female', grade: 'C' },
  { id: 'af_sky', name: 'Sky', language: 'en-us', accent: 'American', gender: 'Female', grade: 'C-' },
  { id: 'af_jessica', name: 'Jessica', language: 'en-us', accent: 'American', gender: 'Female', grade: 'D' },
  { id: 'af_river', name: 'River', language: 'en-us', accent: 'American', gender: 'Female', grade: 'D' },
  { id: 'am_fenrir', name: 'Fenrir', language: 'en-us', accent: 'American', gender: 'Male', grade: 'C+' },
  { id: 'am_michael', name: 'Michael', language: 'en-us', accent: 'American', gender: 'Male', grade: 'C+' },
  { id: 'am_puck', name: 'Puck', language: 'en-us', accent: 'American', gender: 'Male', grade: 'C+' },
  { id: 'am_echo', name: 'Echo', language: 'en-us', accent: 'American', gender: 'Male', grade: 'D' },
  { id: 'am_eric', name: 'Eric', language: 'en-us', accent: 'American', gender: 'Male', grade: 'D' },
  { id: 'am_liam', name: 'Liam', language: 'en-us', accent: 'American', gender: 'Male', grade: 'D' },
  { id: 'am_onyx', name: 'Onyx', language: 'en-us', accent: 'American', gender: 'Male', grade: 'D' },
  { id: 'am_adam', name: 'Adam', language: 'en-us', accent: 'American', gender: 'Male', grade: 'F+' },
  { id: 'bf_emma', name: 'Emma', language: 'en-gb', accent: 'British', gender: 'Female', grade: 'B-' },
  { id: 'bf_isabella', name: 'Isabella', language: 'en-gb', accent: 'British', gender: 'Female', grade: 'C' },
  { id: 'bf_alice', name: 'Alice', language: 'en-gb', accent: 'British', gender: 'Female', grade: 'D' },
  { id: 'bf_lily', name: 'Lily', language: 'en-gb', accent: 'British', gender: 'Female', grade: 'D' },
  { id: 'bm_fable', name: 'Fable', language: 'en-gb', accent: 'British', gender: 'Male', grade: 'C' },
  { id: 'bm_george', name: 'George', language: 'en-gb', accent: 'British', gender: 'Male', grade: 'C' },
  { id: 'bm_daniel', name: 'Daniel', language: 'en-gb', accent: 'British', gender: 'Male', grade: 'D' },
  { id: 'bm_lewis', name: 'Lewis', language: 'en-gb', accent: 'British', gender: 'Male', grade: 'D+' },
];

export const PIPER_VOICES: TtsVoice[] = [
  { id: 'en_US-hfc_female-medium', name: 'HFC Female', language: 'en-us', accent: 'American', gender: 'Female', grade: 'A' },
  { id: 'en_US-lessac-high', name: 'Lessac', language: 'en-us', accent: 'American', gender: 'Female', grade: 'A-' },
  { id: 'en_US-kristin-medium', name: 'Kristin', language: 'en-us', accent: 'American', gender: 'Female', grade: 'B' },
  { id: 'en_US-amy-medium', name: 'Amy', language: 'en-us', accent: 'American', gender: 'Female', grade: 'B' },
  { id: 'en_US-ljspeech-high', name: 'LJ Speech', language: 'en-us', accent: 'American', gender: 'Female', grade: 'B-' },
  { id: 'en_US-hfc_male-medium', name: 'HFC Male', language: 'en-us', accent: 'American', gender: 'Male', grade: 'A' },
  { id: 'en_US-ryan-high', name: 'Ryan', language: 'en-us', accent: 'American', gender: 'Male', grade: 'A-' },
  { id: 'en_US-joe-medium', name: 'Joe', language: 'en-us', accent: 'American', gender: 'Male', grade: 'B' },
  { id: 'en_US-bryce-medium', name: 'Bryce', language: 'en-us', accent: 'American', gender: 'Male', grade: 'B' },
  { id: 'en_US-john-medium', name: 'John', language: 'en-us', accent: 'American', gender: 'Male', grade: 'B-' },
  { id: 'en_GB-cori-high', name: 'Cori', language: 'en-gb', accent: 'British', gender: 'Female', grade: 'A-' },
  { id: 'en_GB-alba-medium', name: 'Alba', language: 'en-gb', accent: 'British', gender: 'Female', grade: 'B' },
  { id: 'en_GB-jenny_dioco-medium', name: 'Jenny', language: 'en-gb', accent: 'British', gender: 'Female', grade: 'B' },
  { id: 'en_GB-alan-medium', name: 'Alan', language: 'en-gb', accent: 'British', gender: 'Male', grade: 'B' },
  { id: 'en_GB-northern_english_male-medium', name: 'Northern Male', language: 'en-gb', accent: 'British', gender: 'Male', grade: 'B' },
];
