"""Word timings of one audio file: words.py in.mp3 out.json   (run with the AI Video Editor venv, it has faster-whisper)"""
import json, sys
from faster_whisper import WhisperModel
seg, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(sys.argv[1], word_timestamps=True)
json.dump([[w.word.strip(), round(w.start, 2), round(w.end, 2)] for s in seg for w in s.words], open(sys.argv[2], "w"))
