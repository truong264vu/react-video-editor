#!/bin/bash

echo "🔧 Fixing typos in variable names..."

# Fix typo in control-item-horizontal.tsx
sed -i '' 's/setControItemDrawerOpen/setControlItemDrawerOpen/g' src/features/editor/control-item-horizontal.tsx
sed -i '' 's/controItemDrawerOpen/controlItemDrawerOpen/g' src/features/editor/control-item-horizontal.tsx

# Fix typo in other files
sed -i '' 's/setControItemDrawerOpen/setControlItemDrawerOpen/g' src/features/editor/control-item/common/outline.tsx
sed -i '' 's/setControItemDrawerOpen/setControlItemDrawerOpen/g' src/features/editor/control-item/common/shadow.tsx
sed -i '' 's/setControItemDrawerOpen/setControlItemDrawerOpen/g' src/features/editor/control-item/common/text.tsx

echo "✅ Typo fixes completed!" 