import 'dotenv/config';
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

// In-memory storage for mock database
const mockData: {
  aiMessages: any[];
  threads: any[];
  replies: any[];
  files: any[];
  supports: any[];
  resources: any[];
  users: any[];
} = {
  aiMessages: [],
  threads: [],
  replies: [],
  files: [],
  supports: [],
  resources: [],
  users: [],
};

let db: any;
let pool: any;

if (!process.env.DATABASE_URL) {
  console.warn("DATABASE_URL not set. Using in-memory mock database.");

  // Mock pool object
  pool = {};

  // Enhanced mock db object that actually stores data in memory
  const getTableName = (table: any): string => {
    // Tables from drizzle schema have _ property with name
    if (table?._?.name) {
      const dbName = table._.name;
      // Convert snake_case to camelCase: ai_messages -> aiMessages
      const camelCase = dbName.replace(/_([a-z])/g, (_: string, letter: string) => letter.toUpperCase());
      return camelCase;
    }

    // Try other properties
    if (typeof table?.name === 'string') {
      return table.name.replace(/_([a-z])/g, (_: string, letter: string) => letter.toUpperCase());
    }

    // Fallback: try to infer from string representation
    const str = String(table);
    const tableMap: Record<string, string> = {
      'ai_messages': 'aiMessages',
      'aiMessages': 'aiMessages',
      'threads': 'threads',
      'replies': 'replies',
      'files': 'files',
      'supports': 'supports',
      'resources': 'resources',
    };

    for (const [key, value] of Object.entries(tableMap)) {
      if (str.includes(key)) {
        return value;
      }
    }

    console.warn('Unknown table, using fallback:', table);
    return 'aiMessages'; // Default fallback
  };

  const extractFieldAndValue = (condition: any): { field?: string; value?: any } => {
    // Drizzle's eq() creates conditions with different structures
    // Try to extract field name and value

    // Method 1: condition.left.column.name / condition.right.value
    if (condition.left) {
      const fieldObj = condition.left.column || condition.left;
      const field = fieldObj?.name || fieldObj?._?.name || fieldObj?.column?.name;
      const valueObj = condition.right;
      const value = valueObj?.value ?? valueObj;
      if (field && value !== undefined) {
        return { field, value };
      }
    }

    // Method 2: condition.column / condition.value
    if (condition.column) {
      const field = condition.column?.name || condition.column?._?.name;
      const value = condition.value;
      if (field && value !== undefined) {
        return { field, value };
      }
    }

    // Method 3: Direct properties
    if (condition.operator === '=') {
      const field = condition.left?.column?.name || condition.left?.name;
      const value = condition.right?.value ?? condition.right;
      if (field && value !== undefined) {
        return { field, value };
      }
    }

    return {};
  };

  const filterByCondition = (data: any[], condition: any, table: any): any[] => {
    if (!condition) return data;

    const { field, value } = extractFieldAndValue(condition);

    if (field && value !== undefined) {
      console.log(`Mock DB filtering: field="${field}", value="${value}"`);
      const filtered = data.filter((row: any) => {
        // Try multiple field name formats (camelCase, snake_case, lowercase)
        const camelField = field;
        const snakeField = field.replace(/([A-Z])/g, '_$1').toLowerCase();
        const lowerField = field.toLowerCase();

        return row[camelField] === value ||
          row[snakeField] === value ||
          row[lowerField] === value ||
          row[field] === value;
      });
      console.log(`Mock DB filtered ${data.length} -> ${filtered.length} rows`);
      return filtered;
    }

    // If we can't parse the condition, log it and return all data
    console.warn("Mock DB: Could not parse condition, returning all data. Condition:", condition);
    return data;
  };

  db = {
    select: () => ({
      from: (table: any) => {
        const tableName = getTableName(table);
        const data = mockData[tableName as keyof typeof mockData] || [];

        const result = {
          where: (condition: any) => {
            const filtered = filterByCondition([...data], condition, table);
            const whereResult = {
              orderBy: (order: any) => {
                const sorted = [...filtered].sort((a: any, b: any) => {
                  if (a.createdAt && b.createdAt) return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                  return 0;
                });
                return Promise.resolve(sorted);
              },
              then: (onfulfilled: any) => Promise.resolve(filtered).then(onfulfilled),
            };
            return whereResult;
          },
          orderBy: (order: any) => {
            const sorted = [...data].sort((a: any, b: any) => {
              if (a.createdAt && b.createdAt) return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
              return 0;
            });
            return Promise.resolve(sorted);
          },
          then: (onfulfilled: any) => Promise.resolve(data).then(onfulfilled),
        };
        return result;
      },
    }),
    insert: (table: any) => ({
      values: (values: any | any[]) => ({
        returning: () => {
          const tableName = getTableName(table);
          if (!mockData[tableName as keyof typeof mockData]) {
            mockData[tableName as keyof typeof mockData] = [];
          }
          const valuesArray = Array.isArray(values) ? values : [values];
          const inserted = valuesArray.map((val: any) => {
            const isUsersTable = tableName === 'users';
            // Convert camelCase to snake_case for database field names
            const converted: any = {};

            if (isUsersTable) {
              converted.id = mockData.users.length + 1;
            } else {
              converted.id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `mock-${Date.now()}-${Math.random()}`;
            }

            for (const [key, value] of Object.entries(val)) {
              // Convert camelCase to snake_case: conversationId -> conversation_id
              const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
              converted[snakeKey] = value;
              // Also keep camelCase for compatibility
              converted[key] = value;
            }
            converted.created_at = new Date();
            converted.createdAt = new Date();
            return converted;
          });
          (mockData[tableName as keyof typeof mockData] as any[]).push(...inserted);
          console.log(`Mock DB INSERT INTO ${tableName}`, { count: inserted.length, data: inserted[0] });
          return Promise.resolve(inserted);
        },
      }),
    }),
    update: (table: any) => ({
      set: (values: any) => ({
        where: (condition: any) => {
          const tableName = getTableName(table);
          const data = mockData[tableName as keyof typeof mockData] || [];
          const { field, value } = extractFieldAndValue(condition);
          if (field && value !== undefined) {
            data.forEach((row: any) => {
              if (row[field] === value) Object.assign(row, values);
            });
          }
          return Promise.resolve([{ count: 1 }]);
        },
      }),
    }),
    delete: (table: any) => ({
      where: (condition: any) => {
        const tableName = getTableName(table);
        const data = mockData[tableName as keyof typeof mockData] || [];
        console.log(`Mock DB DELETE FROM ${tableName}`, { condition, count: data.length });
        return Promise.resolve([{ count: 0 }]);
      },
    }),
  };
} else {
  pool = new Pool({ connectionString: process.env.DATABASE_URL });
  db = drizzle(pool, { schema });
}

export { pool, db };
