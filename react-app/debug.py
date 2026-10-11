import json, os
os.chdir('C:\\Users\\sajad\\source\\repos\\projects\\studio\\frontend\\react-app')
with open('package.json') as f:
    pkg = json.load(f)
print('=== PACKAGE INFO ===')
for key in ['typescript', 'react', 'react-dom', 'react-router-dom', '@tanstack/react-query', 'zustand', 'tailwindcss', 'tailwindcss-rtl']:
    val = pkg.get('devDependencies', {}).get(key, 'NOT FOUND')
    print(f'{key}: {val}')
print()
for key in ['axios', 'zod']:
    val = pkg.get('dependencies', {}).get(key, 'NOT FOUND')
    print(f'dependencies {key}: {val}')
print()
# Check if node_modules has typescript
tsc_path = os.path.join('node_modules', '.bin', 'tsc')
print(f'tsc exists: {os.path.exists(tsc_path)}')
# List key source files
src_dir = 'src'
if os.path.exists(src_dir):
    print(f'src directory exists')
    # Check specific files
    files_to_check = [
        'src/app.tsx',
        'src/main.tsx', 
        'src/services/apiClient.ts',
        'src/stores/auth.ts',
        'src/stores/schedule.ts',
        'src/lib/persianDate.ts',
        'src/lib/time.ts',
        'src/lib/index.ts',
        'src/types/api.ts',
        'src/components/layout/Sidebar.tsx',
        'src/components/layout/Header.tsx',
        'src/components/layout/Footer.tsx',
        'src/components/layout/FollowupsBell.tsx',
    ]
    for f in files_to_check:
        exists = os.path.exists(f)
        print(f'{f}: {\"EXISTS\" if exists else \"MISSING\"}')