import glob
import os
import re

files = glob.glob("c:/Users/vijay/smartqpaper - Copy/frontend/src/pages/*.tsx")

for filepath in files:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
        
    original = content
    
    # We will split by React.CSSProperties = { or similar
    # A simpler way is to just do a regex replace:
    # If we see color: "#1f2937", we check the preceding 150 chars and following 150 chars
    # If there is "linear-gradient" or "#fbbf24" or "#d4af37", we keep it. Otherwise, change to "#f8fafc"
    
    def repl(m):
        start = max(0, m.start() - 150)
        end = min(len(content), m.end() + 150)
        context = content[start:end]
        if "linear-gradient" in context or "#fbbf24" in context or "#d4af37" in context:
            return m.group(0) # keep
        return 'color: "#f8fafc"'
        
    content = re.sub(r'color:\s*"#1f2937"', repl, content)
    
    # Also fix <label style={{ color: "#1f2937" }}>
    content = content.replace('color: "#1f2937" }}', 'color: "#f8fafc" }}')
        
    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated contrast in {os.path.basename(filepath)}")
