import re

with open('prisma/schema.prisma', 'r', encoding='utf-8') as f:
    schema = f.read()

# 1. Replace provider and url
schema = schema.replace('provider = "postgresql"', 'provider = "sqlite"')
schema = schema.replace('url      = env("DATABASE_URL")', 'url      = "file:./dev.db"')

# 2. Remove @db.Text
schema = schema.replace(' @db.Text', '')

# 3. Find all enums
enum_names = re.findall(r'enum\s+(\w+)\s+\{', schema)

# 4. Remove enum definitions completely
schema = re.sub(r'enum\s+\w+\s+\{[\s\S]*?\}', '', schema)

# 5. Replace usages of enums with String
for enum_name in enum_names:
    # Match fields like `role Role @default(PLAYER)`
    # Need to change to `role String @default("PLAYER")`
    # Also optional fields `playerRole PlayerRole?` to `playerRole String?`
    
    # Optional fields
    schema = re.sub(rf'\b{enum_name}\?', 'String?', schema)
    # Required fields without default
    schema = re.sub(rf'\b{enum_name}\b(?!\s*@default)', 'String', schema)
    
    # Required fields with default
    def replace_default(match):
        field_type = "String"
        default_val = match.group(1)
        return f'{field_type} @default("{default_val}")'
        
    schema = re.sub(rf'\b{enum_name}\s+@default\((\w+)\)', replace_default, schema)

with open('prisma/schema.prisma', 'w', encoding='utf-8') as f:
    f.write(schema)

print("Schema updated successfully for SQLite!")
