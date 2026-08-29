with open('app/main.py', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace('O(n²)', 'O(n^2)')
content = content.replace('O(n²)', 'O(n^2)')

with open('app/main.py', 'w', encoding='utf-8') as f:
    f.write(content)

print('Fixed successfully!')
