import os
import re

toast_import = 'import { toast } from "react-hot-toast";'
count = 0

for root, dirs, files in os.walk('frontend/src'):
    for file in files:
        if file.endswith('.tsx') and file != 'StudentExamAttempt.tsx' and file != 'App.tsx':
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()

            if 'alert(' in content:
                # Add import if missing
                if 'react-hot-toast' not in content:
                    lines = content.split('\n')
                    last_import_idx = 0
                    for i, line in enumerate(lines):
                        if line.startswith('import '):
                            last_import_idx = i
                    lines.insert(last_import_idx + 1, toast_import)
                    content = '\n'.join(lines)

                def repl(match):
                    params = match.group(1)
                    lower_params = params.lower()
                    if 'success' in lower_params or 'created' in lower_params or 'uploaded' in lower_params or 'started' in lower_params or 'copied' in lower_params or 'welcome' in lower_params:
                        return f'toast.success({params})'
                    return f'toast.error({params})'
                
                new_content = re.sub(r'alert\s*\((.*?)\)', repl, content, flags=re.DOTALL)
                
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                print(f'Updated {file}')
                count += 1
print(f'Total files updated: {count}')
