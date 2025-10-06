import SQLite from 'react-native-sqlite-storage';

interface DatabaseConfig {
  name: string;
  location: string;
}

interface User {
  id?: string;
  name: string;
  email: string;
  role: string;
  created_at?: string;
}

interface DatabaseResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  userId?: string;
  skipped?: boolean;
}

interface UserUpdateData {
  name?: string;
  email?: string;
  role?: string;
}

interface SQLiteTransaction {
  executeSql(
    sqlStatement: string,
    params?: any[],
    callback?: (tx: SQLiteTransaction, results: SQLiteResultSet) => void,
    errorCallback?: (error: any) => void
  ): void;
}

interface SQLiteResultSet {
  rowsAffected: number;
  rows: {
    length: number;
    item(index: number): any;
    raw(): any[];
  };
}

class UserDatabaseService {
  private db: SQLite.SQLiteDatabase | null = null;
  private readonly databaseName: string = 'Users123.db';
  private readonly tableName: string = 'table_user';

  constructor() {
    this.initDatabase();
  }

  // Initialize database
  initDatabase = async (): Promise<void> => {
    try {
      this.db = await SQLite.openDatabase({
        name: this.databaseName,
        location: 'default',
      } as DatabaseConfig);
      console.log('Database initialized successfully');

      // Check if table exists, create if it doesn't
      const tableExists = await this.checkTableExists();
      if (!tableExists) {
        await this.createTable();
      } else {
        console.log('Table already exists, skipping creation');
      }
    } catch (error) {
      console.log('Database initialization error: ', error);
      throw error;
    }
  };

  // Check if table exists
  checkTableExists = async (): Promise<boolean> => {
    return new Promise<boolean>((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.transaction((tx: SQLiteTransaction) => {
        tx.executeSql(
          `SELECT name FROM sqlite_master WHERE type='table' AND name='${this.tableName}'`,
          [],
          (tx: SQLiteTransaction, results: SQLiteResultSet) => {
            const exists = results.rows.length > 0;
            console.log(`Table ${this.tableName} exists:`, exists);
            resolve(exists);
          },
          (error: any) => {
            console.log('Error checking table existence:', error);
            reject(error);
          }
        );
      });
    });
  };

  // Create table ONLY if it doesn't exist
  createTable = async (): Promise<SQLiteResultSet> => {
    return new Promise<SQLiteResultSet>((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.transaction((tx: SQLiteTransaction) => {
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS ${this.tableName} (
            id TEXT PRIMARY KEY NOT NULL UNIQUE,
            name VARCHAR(255),
            email VARCHAR(255),
            role VARCHAR(50),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )`,
          [],
          (tx: SQLiteTransaction, results: SQLiteResultSet) => {
            console.log('Table created successfully (or already exists)');
            resolve(results);
          },
          (error: any) => {
            console.log('Table creation failed:', error);
            reject(error);
          }
        );
      });
    });
  };


  // Fetch all users from database
  fetchAllUsers = async (): Promise<DatabaseResponse<User[]>> => {
    const tableExists = await this.checkTableExists();
    if (!tableExists) {
      console.log('Table does not exist, returning empty array');
      return { success: true, data: [] };
    }

    return new Promise<DatabaseResponse<User[]>>((resolve, reject) => {
      if (!this.db) {
        reject({ success: false, error: 'Database not initialized' });
        return;
      }

      this.db.transaction((tx: SQLiteTransaction) => {
        tx.executeSql(
          `SELECT * FROM ${this.tableName} ORDER BY created_at DESC`,
          [],
          (tx: SQLiteTransaction, results: SQLiteResultSet) => {
            const users: User[] = [];
            for (let i = 0; i < results.rows.length; i++) {
              users.push(results.rows.item(i) as User);
            }
            resolve({ success: true, data: users });
          },
          (error: any) => {
            console.log('Error fetching users:', error);
            reject({ success: false, error: error.message });
          }
        );
      });
    });
  };


  // Check if user ID already exists
  checkUserIdExists = async (userId: string): Promise<boolean> => {
    const tableExists = await this.checkTableExists();
    if (!tableExists) {
      return false; // Table doesn't exist, so ID doesn't exist
    }

    return new Promise<boolean>((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.transaction((tx: SQLiteTransaction) => {
        tx.executeSql(
          `SELECT id FROM ${this.tableName} WHERE id = ?`,
          [userId],
          (tx: SQLiteTransaction, results: SQLiteResultSet) => {
            const exists = results.rows.length > 0;
            console.log(`User ID ${userId} exists:`, exists);
            resolve(exists);
          },
          (error: any) => {
            console.log('Error checking user ID:', error);
            reject(error);
          }
        );
      });
    });
  };

  // Generate unique ID
  generateUniqueId = (): string => {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  };

  insertUser = async (userData: User): Promise<DatabaseResponse> => {
    const { id, name, email, role } = userData;

    // Use provided ID or generate new one
    const userId: string = id || this.generateUniqueId();
    const fullName: string = name;

    // Check if user ID already exists
    const idExists = await this.checkUserIdExists(userId);
    if (idExists) {
      return {
        success: false,
        error: `User with ID ${userId} already exists!`,
        skipped: true
      };
    }

    return new Promise<DatabaseResponse>((resolve, reject) => {
      if (!this.db) {
        reject({ success: false, error: 'Database not initialized' });
        return;
      }

      this.db.transaction((tx: SQLiteTransaction) => {
        tx.executeSql(
          `INSERT INTO ${this.tableName} (id, name, email, role) VALUES (?, ?, ?, ?)`,
          [userId, fullName, email, role],
          (tx: SQLiteTransaction, results: SQLiteResultSet) => {
            console.log('Insert results:', results.rowsAffected);

            if (results.rowsAffected > 0) {
              resolve({
                success: true,
                message: 'User created successfully!',
                userId: userId
              });
            } else {
              reject({
                success: false,
                error: 'Registration Failed - No rows affected'
              });
            }
          },
          (error: any) => {
            console.log('Error inserting user:', error);

            if (error.message && error.message.includes('UNIQUE constraint failed')) {
              reject({
                success: false,
                error: `User with ID ${userId} already exists!`,
                skipped: true
              });
            } else {
              reject({
                success: false,
                error: 'Failed to save user data: ' + error.message
              });
            }
          }
        );
      });
    });
  };

  updateUser = async (id: string, updates: UserUpdateData): Promise<DatabaseResponse> => {
    const { name, email, role } = updates;

    return new Promise<DatabaseResponse>((resolve, reject) => {
      if (!this.db) {
        reject({ success: false, error: 'Database not initialized' });
        return;
      }

      this.db.transaction((tx: SQLiteTransaction) => {
        tx.executeSql(
          `UPDATE ${this.tableName}
           SET name = ?, email = ?, role = ?
           WHERE id = ?`,
          [name, email, role, id],
          (tx: SQLiteTransaction, results: SQLiteResultSet) => {
            if (results.rowsAffected > 0) {
              resolve({
                success: true,
                message: 'User updated successfully!'
              });
            } else {
              resolve({
                success: false,
                error: 'User not found or no changes made'
              });
            }
          },
          (error: any) => {
            console.log('Error updating user:', error);
            reject({ success: false, error: error.message });
          }
        );
      });
    });
  };

  // ========== DELETE DATA ==========

  // Delete user by ID
  deleteUser = async (id: string): Promise<DatabaseResponse> => {
    return new Promise<DatabaseResponse>((resolve, reject) => {
      if (!this.db) {
        reject({ success: false, error: 'Database not initialized' });
        return;
      }

      this.db.transaction((tx: SQLiteTransaction) => {
        tx.executeSql(
          `DELETE FROM ${this.tableName} WHERE id = ?`,
          [id],
          (tx: SQLiteTransaction, results: SQLiteResultSet) => {
            if (results.rowsAffected > 0) {
              resolve({
                success: true,
                message: 'User deleted successfully!'
              });
            } else {
              resolve({
                success: false,
                error: 'User not found'
              });
            }
          },
          (error: any) => {
            console.log('Error deleting user:', error);
            reject({ success: false, error: error.message });
          }
        );
      });
    });
  };
}

const userDB = new UserDatabaseService();
export default userDB;

export type { User, DatabaseResponse, UserUpdateData };