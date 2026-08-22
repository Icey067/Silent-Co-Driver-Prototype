import sys
import json
import time
import warnings
import os

# Suppress warnings and standard error
warnings.filterwarnings('ignore')
sys.stderr = open(os.devnull, 'w')
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3' 

def main():
    start_time = time.time()
    
    if len(sys.argv) < 2:
        print(json.dumps({
            "whisper_transcript": "",
            "mean_energy": 0.0,
            "pitch_variance": 0.0,
            "local_inference_time_ms": 0.0
        }))
        sys.exit(1)
        
    audio_path = sys.argv[1]
    
    mean_energy = 0.0
    pitch_variance = 0.0
    whisper_transcript = ""
    
    try:
        import librosa
        import numpy as np
        
        # Load audio at 16000Hz
        y, sr = librosa.load(audio_path, sr=16000)
        
        # Compute RMS Energy
        rms = librosa.feature.rms(y=y)
        mean_energy = float(np.mean(rms))
        
        # Compute Fundamental Frequency (F0) pitch tracking via librosa.pyin
        f0, voiced_flag, voiced_probs = librosa.pyin(y, fmin=librosa.note_to_hz('C2'), fmax=librosa.note_to_hz('C7'))
        
        if f0 is not None:
            # calculate pitch_variance across voiced frames
            valid_f0 = f0[~np.isnan(f0)]
            if len(valid_f0) > 0:
                pitch_variance = float(np.var(valid_f0))
    except Exception:
        pass
        
    try:
        from faster_whisper import WhisperModel
        
        # Transcribe using a quantized model
        model = WhisperModel("tiny.en", device="cpu", compute_type="int8")
        segments, info = model.transcribe(audio_path, beam_size=5)
        
        whisper_transcript = " ".join([segment.text for segment in segments]).strip()
    except Exception:
        pass

    end_time = time.time()
    local_inference_time_ms = (end_time - start_time) * 1000.0

    print(json.dumps({
        "whisper_transcript": whisper_transcript,
        "mean_energy": mean_energy,
        "pitch_variance": pitch_variance,
        "local_inference_time_ms": local_inference_time_ms
    }))

if __name__ == '__main__':
    main()
