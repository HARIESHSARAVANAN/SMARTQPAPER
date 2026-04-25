import os
import re

directory = "c:/Users/vijay/smartqpaper - Copy/frontend/src"

replacements = {
    # Backgrounds
    r"#0f172a": "var(--bg-primary)",
    r"#050B14": "var(--bg-deep)",
    r"#1e293b": "var(--bg-secondary)",
    r"#1f2937": "var(--bg-card)",
    r"rgba\(15, 23, 42, 0.4\)": "var(--bg-translucent)",
    r"rgba\(15, 23, 42, 0.8\)": "var(--bg-overlay)",
    
    # Text
    r"#f8fafc": "var(--text-primary)",
    r"#e2e8f0": "var(--text-bright)",
    r"#cbd5e1": "var(--text-muted)",
    r"#94a3b8": "var(--text-secondary)",
    r"#64748b": "var(--text-tertiary)",
    
    # Accents
    r"#fbbf24": "var(--accent-primary)",
    r"#d4af37": "var(--accent-secondary)",
    r"#b45309": "var(--accent-dark)",
    
    # Borders
    r"#334155": "var(--border-color)",
    r"#475569": "var(--border-hover)",
    
    # Validation
    r"#34d399": "var(--success)",
    r"#10b981": "var(--success-dark)",
    r"#ef4444": "var(--danger)",
    r"#dc2626": "var(--danger-dark)",
}

def replace_in_file(filepath):
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()
    
    orig_content = content
    for hex_val, css_var in replacements.items():
        # Case insensitive regex match for hex codes
        content = re.sub(hex_val, css_var, content, flags=re.IGNORECASE)
        
    if orig_content != content:
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Updated {filepath}")

for root, _, files in os.walk(directory):
    for file in files:
        if file.endswith((".tsx", ".ts", ".css")):
            replace_in_file(os.path.join(root, file))

print("Color replacement complete.")
