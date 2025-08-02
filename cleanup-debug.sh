#!/bin/bash

echo "🧹 Cleaning up debug and test code..."

# Remove console statements
echo "Removing console statements..."
find src -name "*.ts" -o -name "*.tsx" | xargs sed -i '' '/console\.log/d'
find src -name "*.ts" -o -name "*.tsx" | xargs sed -i '' '/console\.warn/d'
find src -name "*.ts" -o -name "*.tsx" | xargs sed -i '' '/console\.error/d'
find src -name "*.ts" -o -name "*.tsx" | xargs sed -i '' '/debugger/d'

# Remove debug comments
echo "Removing debug comments..."
find src -name "*.ts" -o -name "*.tsx" | xargs sed -i '' '/\/\/ Debug/d'
find src -name "*.ts" -o -name "*.tsx" | xargs sed -i '' '/\/\/ debug/d'
find src -name "*.ts" -o -name "*.tsx" | xargs sed -i '' '/\/\/ TODO/d'
find src -name "*.ts" -o -name "*.tsx" | xargs sed -i '' '/\/\/ FIXME/d'

# Remove test-related comments
echo "Removing test comments..."
find src -name "*.ts" -o -name "*.tsx" | xargs sed -i '' '/\/\/ Test/d'
find src -name "*.ts" -o -name "*.tsx" | xargs sed -i '' '/\/\/ For Testing/d'

# Remove empty lines that might be left
echo "Cleaning up empty lines..."
find src -name "*.ts" -o -name "*.tsx" | xargs sed -i '' '/^[[:space:]]*$/d'

echo "✅ Cleanup completed!" 