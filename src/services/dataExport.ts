import { Paths, File as ExpoFile } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { getDatabase } from '../db/database';

async function writeTextFile(dir: typeof Paths.cache, name: string, content: string): Promise<string> {
  const file = new ExpoFile(dir, name);
  // Use the writable stream API to write content
  const writer = file.writableStream();
  const encoder = new TextEncoder();
  const w = writer.getWriter();
  await w.write(encoder.encode(content));
  await w.close();
  return file.uri;
}

export interface ExportOptions {
  includeRoutines: boolean;
  includeMedications: boolean;
  includeEmotions: boolean;
  includeTasks: boolean;
  includeTimerSessions: boolean;
  dateFrom?: string; // YYYY-MM-DD
  dateTo?: string;
  format: 'csv' | 'json';
}

function escapeCSV(value: any): string {
  if (value == null) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function exportData(options: ExportOptions): Promise<string> {
  const db = getDatabase();

  const dateFilter = (dateCol: string) => {
    const conditions: string[] = [];
    if (options.dateFrom) conditions.push(`${dateCol} >= '${options.dateFrom}'`);
    if (options.dateTo) conditions.push(`${dateCol} <= '${options.dateTo}'`);
    return conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  };

  if (options.format === 'json') {
    const data: Record<string, any[]> = {};

    if (options.includeRoutines) {
      const routines = db.getAllSync('SELECT * FROM routines');
      const steps = db.getAllSync('SELECT * FROM routine_steps ORDER BY sort_order');
      const logs = db.getAllSync(`SELECT * FROM routine_logs ${dateFilter('date')}`);
      data.routines = routines;
      data.routine_steps = steps;
      data.routine_logs = logs;
    }

    if (options.includeMedications) {
      const meds = db.getAllSync('SELECT * FROM medications');
      const logs = db.getAllSync(`SELECT * FROM medication_logs ${dateFilter('date')}`);
      data.medications = meds;
      data.medication_logs = logs;
    }

    if (options.includeEmotions) {
      const logs = db.getAllSync(`SELECT * FROM emotion_logs ${dateFilter('date')}`);
      data.emotion_logs = logs;
    }

    if (options.includeTasks) {
      const tasks = db.getAllSync('SELECT * FROM tasks');
      data.tasks = tasks;
    }

    const content = JSON.stringify(data, null, 2);
    return await writeTextFile(Paths.cache, 'focusflow-export.json', content);

  } else {
    let csv = '';

    if (options.includeRoutines) {
      const logs = db.getAllSync(
        `SELECT rl.*, rs.title as step_title, r.name as routine_name
         FROM routine_logs rl
         LEFT JOIN routine_steps rs ON rl.step_id = rs.id
         LEFT JOIN routines r ON rl.routine_id = r.id
         ${dateFilter('rl.date')}`
      ) as any[];
      csv += '--- Routine Logs ---\n';
      csv += 'Date,Routine,Step,Status,Started At,Completed At\n';
      for (const log of logs) {
        csv += [log.date, log.routine_name, log.step_title, log.status, log.started_at || '', log.completed_at || ''].map(escapeCSV).join(',') + '\n';
      }
      csv += '\n';
    }

    if (options.includeMedications) {
      const logs = db.getAllSync(
        `SELECT ml.*, m.name as med_name
         FROM medication_logs ml
         LEFT JOIN medications m ON ml.medication_id = m.id
         ${dateFilter('ml.date')}`
      ) as any[];
      csv += '--- Medication Logs ---\n';
      csv += 'Date,Medication,Status,Logged At,Scheduled Time\n';
      for (const log of logs) {
        csv += [log.date, log.med_name, log.status, log.logged_at || '', log.scheduled_time || ''].map(escapeCSV).join(',') + '\n';
      }
      csv += '\n';
    }

    if (options.includeEmotions) {
      const logs = db.getAllSync(`SELECT * FROM emotion_logs ${dateFilter('date')}`) as any[];
      csv += '--- Emotion Logs ---\n';
      csv += 'Date,Time,Emotion,Intensity,Context,Triggers\n';
      for (const log of logs) {
        csv += [log.date, log.time, log.emotion, log.intensity || '', log.context || '', log.triggers || ''].map(escapeCSV).join(',') + '\n';
      }
      csv += '\n';
    }

    if (options.includeTasks) {
      const tasks = db.getAllSync('SELECT * FROM tasks') as any[];
      csv += '--- Tasks ---\n';
      csv += 'Title,Category,Priority,Status,Created At\n';
      for (const task of tasks) {
        csv += [task.title, task.category || '', task.priority || '', task.completed ? 'Done' : 'Open', task.created_at || ''].map(escapeCSV).join(',') + '\n';
      }
    }

    return await writeTextFile(Paths.cache, 'focusflow-export.csv', csv);
  }
}

export async function shareExport(filePath: string): Promise<void> {
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(filePath, {
      mimeType: filePath.endsWith('.json') ? 'application/json' : 'text/csv',
      dialogTitle: 'Export FocusFlow Data',
    });
  }
}
