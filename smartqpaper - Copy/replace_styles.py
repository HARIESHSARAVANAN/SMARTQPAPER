import os
import glob

# Paths to search
pages_path = "c:/Users/vijay/smartqpaper - Copy/frontend/src/pages/*.tsx"
components_path = "c:/Users/vijay/smartqpaper - Copy/frontend/src/components/*.tsx"

files = glob.glob(pages_path) + glob.glob(components_path)

replacements = {
    # Backgrounds
    '"#f9fafb"': '"#0f172a"',
    '"white"': '"#1f2937"',
    '"#ffffff"': '"#1f2937"',
    '"#f3f4f6"': '"#334155"',
    '"#e5e7eb"': '"#475569"',
    '"#f9fafb" // Deep black background': '"#0f172a"',
    
    # Text colors
    '"#111827"': '"#f8fafc"',
    '"#6b7280"': '"#94a3b8"',
    '"#374151"': '"#cbd5e1"',
    '"#4b5563"': '"#cbd5e1"',
    
    # Borders
    '"1px solid #e5e7eb"': '"1px solid #334155"',
    '"1px solid #f3f4f6"': '"1px solid #334155"',
    '"1px solid #d1d5db"': '"1px solid #475569"',
    
    # Gradients & Colors
    '"linear-gradient(135deg,#6366f1,#7c3aed)"': '"linear-gradient(135deg, #b45309, #d4af37)"',
    '"linear-gradient(90deg, #6366f1, #8b5cf6)"': '"linear-gradient(90deg, #d4af37, #fbbf24)"',
    '"linear-gradient(135deg, #eef2ff 0%, #f8fafc 50%, #e0e7ff 100%)"': '"linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)"',
    '"#6366f1"': '"#fbbf24"', # Primary indigo -> Gold
    '"#10b981"': '"#34d399"', # Emerald -> Light emerald
    
    # Shadows
    '"0 12px 30px rgba(0,0,0,0.08)"': '"0 12px 30px rgba(0,0,0,0.3)"',
    '"0 6px 18px rgba(0,0,0,0.05)"': '"0 6px 18px rgba(0,0,0,0.2)"',
    '"0 20px 50px rgba(0,0,0,0.08)"': '"0 20px 50px rgba(0,0,0,0.4)"',
    '"0 10px 25px rgba(0,0,0,0.05)"': '"0 10px 25px rgba(0,0,0,0.3)"',
    '"0 15px 35px rgba(0,0,0,0.08)"': '"0 15px 35px rgba(0,0,0,0.4)"',
}

for filepath in files:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
        
    original = content
    for old_str, new_str in replacements.items():
        content = content.replace(old_str, new_str)
        
    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated: {os.path.basename(filepath)}")
print("Style replacement complete.")
