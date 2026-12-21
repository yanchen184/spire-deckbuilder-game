"""Generate one still image with local ComfyUI (Wan2.2 TI2V 5B, length=1).

Usage: python scripts/art/comfy_wan.py <out.png> <width> <height> <seed> "<prompt>"
"""
import json
import shutil
import sys
import time
import urllib.request

HOST = "http://127.0.0.1:8188"
OUTPUT_DIR = "C:/Users/user/Documents/ComfyUI/output"
NEGATIVE = (
    "text, letters, watermark, logo, signature, frame, border, blurry, low quality, jpeg artifacts, "
    "deformed hands, extra fingers, extra limbs, bad anatomy, cartoon, anime, 3d render, photo, "
    "multiple characters, cropped head, static, overexposed"
)


def workflow(prompt, width, height, seed):
    return {
        "1": {"class_type": "UNETLoader", "inputs": {"unet_name": "wan2.2_ti2v_5B_fp16.safetensors", "weight_dtype": "default"}},
        "2": {"class_type": "CLIPLoader", "inputs": {"clip_name": "umt5_xxl_fp8_e4m3fn_scaled.safetensors", "type": "wan"}},
        "3": {"class_type": "VAELoader", "inputs": {"vae_name": "wan2.2_vae.safetensors"}},
        "4": {"class_type": "CLIPTextEncode", "inputs": {"text": prompt, "clip": ["2", 0]}},
        "5": {"class_type": "CLIPTextEncode", "inputs": {"text": NEGATIVE, "clip": ["2", 0]}},
        "6": {"class_type": "Wan22ImageToVideoLatent", "inputs": {"vae": ["3", 0], "width": width, "height": height, "length": 1, "batch_size": 1}},
        "7": {"class_type": "ModelSamplingSD3", "inputs": {"model": ["1", 0], "shift": 8.0}},
        "8": {"class_type": "KSampler", "inputs": {
            "model": ["7", 0], "positive": ["4", 0], "negative": ["5", 0], "latent_image": ["6", 0],
            "seed": seed, "steps": 30, "cfg": 5.0, "sampler_name": "uni_pc", "scheduler": "simple", "denoise": 1.0}},
        "9": {"class_type": "VAEDecode", "inputs": {"samples": ["8", 0], "vae": ["3", 0]}},
        "10": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "emberstair"}},
    }


def main():
    out, width, height, seed, prompt = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
    body = json.dumps({"prompt": workflow(prompt, width, height, seed)}).encode()
    req = urllib.request.Request(f"{HOST}/prompt", data=body, headers={"Content-Type": "application/json"})
    prompt_id = json.load(urllib.request.urlopen(req))["prompt_id"]
    started = time.time()
    while time.time() - started < 900:
        history = json.load(urllib.request.urlopen(f"{HOST}/history/{prompt_id}"))
        if prompt_id in history:
            entry = history[prompt_id]
            if entry.get("status", {}).get("status_str") == "error":
                sys.exit(f"ComfyUI error: {json.dumps(entry['status'])[:800]}")
            image = entry["outputs"]["10"]["images"][0]
            shutil.copy(f"{OUTPUT_DIR}/{image.get('subfolder') or ''}/{image['filename']}".replace("//", "/"), out)
            print(f"{out} {time.time() - started:.0f}s")
            return
        time.sleep(3)
    sys.exit("timeout")


if __name__ == "__main__":
    main()
