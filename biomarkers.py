import sys
import json
import warnings
import os

# Suppress all warnings so they do not corrupt the stdout JSON string
warnings.filterwarnings("ignore")
os.environ["PYTHONWARNINGS"] = "ignore"

try:
    import librosa
    import numpy as np
except ImportError:
    # If modules are not installed, output default 0s as JSON and exit
    print(json.dumps({"mean_energy": 0.0, "pitch_variance": 0.0, "error": "Dependencies missing"}))
    sys.exit(0)

def analyze_audio(filepath):
    try:
        # Load the audio at a 16000Hz sample rate
        y, sr = librosa.load(filepath, sr=16000)
        
        # Calculate the RMS Energy (mean energy/loudness)
        rms = librosa.feature.rms(y=y)
        mean_energy = float(np.mean(rms))
        
        # Calculate the Fundamental Frequency (F0 pitch variance) using librosa.pyin
        f0, voiced_flag, voiced_probs = librosa.pyin(
            y, 
            fmin=librosa.note_to_hz('C2'), 
            fmax=librosa.note_to_hz('C7')
        )
        
        # Isolate voiced frames (remove NaNs)
        valid_f0 = f0[~np.isnan(f0)]
        
        if len(valid_f0) > 0:
            pitch_variance = float(np.var(valid_f0))
        else:
            pitch_variance = 0.0
            
        # Print strict, raw JSON object containing exactly two keys
        print(json.dumps({
            "mean_energy": mean_energy,
            "pitch_variance": pitch_variance
        }))
        
    except Exception as e:
        # Fallback in case of processing error to maintain strict JSON
        print(json.dumps({
            "mean_energy": 0.0,
            "pitch_variance": 0.0,
            "error": str(e)
        }))

if __name__ == "__main__":
    if len(sys.argv) > 1:
        analyze_audio(sys.argv[1])
    else:
        print(json.dumps({
            "mean_energy": 0.0,
            "pitch_variance": 0.0,
            "error": "No file path provided"
        }))
