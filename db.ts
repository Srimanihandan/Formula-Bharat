import fs from "fs";
import path from "path";
import crypto from "crypto";

const DB_FILE = path.join(process.cwd(), "mongodb_store.json");

interface Document {
  _id: string;
  [key: string]: any;
}

class Collection {
  private name: string;
  private db: MongoDatabase;

  constructor(name: string, db: MongoDatabase) {
    this.name = name;
    this.db = db;
  }

  private getData(): Document[] {
    const allData = this.db.readData();
    return allData[this.name] || [];
  }

  private saveData(data: Document[]) {
    const allData = this.db.readData();
    allData[this.name] = data;
    this.db.writeData(allData);
  }

  async find(query: Record<string, any> = {}): Promise<Document[]> {
    const data = this.getData();
    return data.filter(doc => {
      for (const key in query) {
        if (doc[key] !== query[key]) {
          return false;
        }
      }
      return true;
    });
  }

  async findOne(query: Record<string, any> = {}): Promise<Document | null> {
    const results = await this.find(query);
    return results.length > 0 ? results[0] : null;
  }

  async insertOne(doc: Omit<Document, "_id"> & { _id?: string }): Promise<Document> {
    const data = this.getData();
    const newDoc = {
      ...doc,
      _id: doc._id || crypto.randomBytes(12).toString("hex")
    } as Document;
    
    data.push(newDoc);
    this.saveData(data);
    return newDoc;
  }

  async updateOne(query: Record<string, any>, update: Record<string, any>): Promise<boolean> {
    const data = this.getData();
    const index = data.findIndex(doc => {
      for (const key in query) {
        if (doc[key] !== query[key]) {
          return false;
        }
      }
      return true;
    });

    if (index === -1) return false;

    // Support standard $set update or shallow merging
    const currentDoc = data[index];
    let updatedDoc = { ...currentDoc };

    if (update.$set) {
      updatedDoc = { ...updatedDoc, ...update.$set };
    } else {
      updatedDoc = { ...updatedDoc, ...update };
    }

    data[index] = updatedDoc;
    this.saveData(data);
    return true;
  }

  async deleteOne(query: Record<string, any>): Promise<boolean> {
    const data = this.getData();
    const index = data.findIndex(doc => {
      for (const key in query) {
        if (doc[key] !== query[key]) {
          return false;
        }
      }
      return true;
    });

    if (index === -1) return false;

    data.splice(index, 1);
    this.saveData(data);
    return true;
  }
}

class MongoDatabase {
  private filePath: string;

  constructor(filePath: string) {
    this.filePath = filePath;
    this.initDb();
  }

  private initDb() {
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify({
        users: [],
        settings: [],
        telemetry_history: []
      }, null, 2));
    }
  }

  readData(): Record<string, Document[]> {
    try {
      this.initDb();
      const content = fs.readFileSync(this.filePath, "utf-8");
      return JSON.parse(content);
    } catch (e) {
      console.error("Error reading database:", e);
      return {};
    }
  }

  writeData(data: Record<string, Document[]>) {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
    } catch (e) {
      console.error("Error writing database:", e);
    }
  }

  collection(name: string): Collection {
    return new Collection(name, this);
  }
}

export const db = new MongoDatabase(DB_FILE);
