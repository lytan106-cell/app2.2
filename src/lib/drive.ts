import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
  size?: string;
}

const DRIVE_API_KEY = "AIzaSyArqTTfzTDBz7ypBo0_S0xSRXvM0Dwh46k";

/**
 * Fetches the user's specific folder ID from Firestore.
 * Collection: app1.1
 * Document ID: user email (trimmed and lowercased)
 * Field name: folderId
 */
export async function getUserFolder(email: string): Promise<string | null> {
  if (!email) return null;
  
  try {
    // Ensure email is clean for document lookup
    const emailKey = email.trim().toLowerCase();
    const docRef = doc(db, "app1.1", emailKey);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      // Matches exactly the 'folderId' field from the screenshot
      return data.folderId || null;
    }
    
    console.warn(`No configuration found in Firestore app1.1 for user: ${emailKey}`);
    return null;
  } catch (error) {
    console.error("Firestore lookup error:", error);
    return null;
  }
}

/**
 * Fetches all PDF metadata from a specific Google Drive folder.
 */
export async function fetchAllInvoiceMetadata(folderId: string): Promise<DriveFile[]> {
  const allFiles: DriveFile[] = [];
  let pageToken: string | undefined = undefined;

  try {
    do {
      const query = `'${folderId}' in parents and mimeType = 'application/pdf' and trashed = false`;
      const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=nextPageToken,files(id,name,mimeType,modifiedTime)&key=${DRIVE_API_KEY}&pageSize=1000${pageToken ? `&pageToken=${pageToken}` : ''}`;
      
      const response = await fetch(url);
      if (!response.ok) throw new Error('Drive API Sync Error');
      
      const data = await response.json();
      if (data.files) {
        allFiles.push(...data.files);
      }
      pageToken = data.nextPageToken;
    } while (pageToken);

    return allFiles;
  } catch (error) {
    console.error("Drive metadata fetch error:", error);
    return [];
  }
}

export function searchInvoices(files: DriveFile[], query: string): DriveFile[] {
  if (!query) return files;
  const lowercaseQuery = query.toLowerCase();
  return files.filter(file => file.name.toLowerCase().includes(lowercaseQuery));
}

export function filterInvoicesByDate(files: DriveFile[], filter: 'all' | 'today' | 'yesterday' | 'week' | 'month'): DriveFile[] {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  return files.filter(file => {
    const modDate = new Date(file.modifiedTime);
    switch (filter) {
      case 'today':
        return modDate >= startOfToday;
      case 'yesterday':
        const yesterday = new Date(startOfToday);
        yesterday.setDate(yesterday.getDate() - 1);
        return modDate >= yesterday && modDate < startOfToday;
      case 'week':
        const lastWeek = new Date(now);
        lastWeek.setDate(lastWeek.getDate() - 7);
        return modDate >= lastWeek;
      case 'month':
        const lastMonth = new Date(now);
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        return modDate >= lastMonth;
      default:
        return true;
    }
  });
}
