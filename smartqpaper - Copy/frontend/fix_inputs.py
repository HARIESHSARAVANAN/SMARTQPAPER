import glob
import os

files = glob.glob("c:/Users/vijay/smartqpaper - Copy/frontend/src/pages/*.tsx")

for filepath in files:
    if "Login.tsx" in filepath or "Register.tsx" in filepath:
        continue
        
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
        
    if 'outline: "none",' in content and 'outline: "none",\n  background:' not in content:
        content = content.replace('outline: "none",', 'outline: "none",\n  background: "#0f172a",\n  color: "#f8fafc",')
        
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated inputs in {os.path.basename(filepath)}")
