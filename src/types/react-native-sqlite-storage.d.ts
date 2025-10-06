// Type declarations for react-native-sqlite-storage
declare module 'react-native-sqlite-storage' {
  export interface DatabaseConfig {
    name: string;
    location: string;
  }

  export interface SQLiteDatabase {
    transaction(callback: (tx: SQLiteTransaction) => void): void;
    close(): Promise<void>;
    executeSql(
      sqlStatement: string,
      params?: any[],
      callback?: (tx: SQLiteDatabase, results: SQLiteResultSet) => void,
      errorCallback?: (error: any) => void
    ): void;
  }

  export interface SQLiteTransaction {
    executeSql(
      sqlStatement: string,
      params?: any[],
      callback?: (tx: SQLiteTransaction, results: SQLiteResultSet) => void,
      errorCallback?: (error: any) => void
    ): void;
  }

  export interface SQLiteResultSet {
    rowsAffected: number;
    rows: {
      length: number;
      item(index: number): any;
      raw(): any[];
    };
  }

  export interface SQLError {
    code?: number;
    message: string;
  }

  export function openDatabase(config: DatabaseConfig): Promise<SQLiteDatabase>;

  export function enablePromise(enable: boolean): void;

  export function DEBUG(enable: boolean): void;

  export function deleteDatabase(config: DatabaseConfig): Promise<void>;
}
