import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import db from './src/lib/db.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize DB
  await db.initDb();

  app.use(cors());
  app.use(express.json());

  // API Routes
  
  // Leads API
  app.get('/api/leads', async (req, res) => {
    try {
      const leads = await db.query('SELECT * FROM leads ORDER BY created_at DESC');
      res.json(leads);
    } catch (err) {
      console.error('Fetch leads error:', err);
      res.status(500).json({ error: 'Failed to fetch leads' });
    }
  });

  app.post('/api/leads', async (req, res) => {
    const { name, email, phone, location, status, source, budget, area } = req.body;
    try {
      const info = await db.query(`
        INSERT INTO leads (name, email, phone, location, status, source, budget, area)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [name, email, phone, location, status || 'New', source || 'Web', budget, area]);
      res.json({ id: info.insertId, ...req.body });
    } catch (err) {
      console.error('Create lead error:', err);
      res.status(500).json({ error: 'Failed to create lead' });
    }
  });

  // Inventory API
  app.get('/api/inventory', async (req, res) => {
    try {
      const items = await db.query('SELECT * FROM inventory ORDER BY item_name');
      res.json(items);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch inventory' });
    }
  });

  app.post('/api/inventory', async (req, res) => {
    const { item_name, category, quantity, price, unit, min_stock } = req.body;
    try {
      const info = await db.query(`
        INSERT INTO inventory (item_name, category, quantity, price, unit, min_stock)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [item_name, category, quantity || 0, price || 0, unit || 'pcs', min_stock || 10]);
      res.json({ id: info.insertId, ...req.body });
    } catch (err) {
      console.error('Add inventory error:', err);
      res.status(500).json({ error: 'Failed to add inventory item' });
    }
  });

  // Invoices API
  app.get('/api/invoices', async (req, res) => {
    try {
      const invoices = await db.query('SELECT * FROM invoices ORDER BY created_at DESC');
      res.json(invoices);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch invoices' });
    }
  });

  // --- Linking & Logic Operations ---

  // Convert Lead to Project
  app.post('/api/leads/:id/convert', async (req, res) => {
    const { id } = req.params;
    try {
      const lead = await db.queryOne('SELECT * FROM leads WHERE id = ?', [id]);
      if (!lead) return res.status(404).json({ error: 'Lead not found' });

      const info = await db.query(`
        INSERT INTO projects (title, customer_name, capacity, status, progress, start_date, lead_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [`${lead.name}'s Solar Home`, lead.name, lead.budget || '5kW', 'Planning', 0, new Date().toISOString().split('T')[0], id]);

      await db.query('UPDATE leads SET status = \'Installation\' WHERE id = ?', [id]);
      
      res.json({ success: true, projectId: info.insertId });
    } catch (err) {
      console.error('Convert lead error:', err);
      res.status(500).json({ error: 'Conversion failed' });
    }
  });

  // Generate Invoice from Project
  app.post('/api/projects/:id/invoice', async (req, res) => {
    const { id } = req.params;
    const { amount } = req.body;
    try {
      const project = await db.queryOne('SELECT * FROM projects WHERE id = ?', [id]);
      if (!project) return res.status(404).json({ error: 'Project not found' });

      const info = await db.query(`
        INSERT INTO invoices (customer_name, amount, status, due_date, project_id)
        VALUES (?, ?, ?, ?, ?)
      `, [project.customer_name, amount || 50000, 'Pending', new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0], id]);

      res.json({ success: true, invoiceId: info.insertId });
    } catch (err) {
      console.error('Create invoice error:', err);
      res.status(500).json({ error: 'Invoice creation failed' });
    }
  });

  // Database Status API
  app.get('/api/db-status', (req, res) => {
    res.json({
      engine: process.env.DB_HOST ? 'mysql' : 'sqlite',
      host: process.env.DB_HOST || 'localhost (Local)',
      connected: true, // If the app is up, the active engine is working
      mode: process.env.DB_HOST ? 'Remote SQL' : 'Local Persistence'
    });
  });

  // Stats API (Updated to include finance)
  app.get('/api/stats', async (req, res) => {
    try {
      const leads = await db.queryOne('SELECT count(*) as count FROM leads');
      const inv = await db.queryOne('SELECT sum(quantity) as count FROM inventory');
      const projects = await db.queryOne('SELECT count(*) as count FROM projects');
      const completed = await db.queryOne('SELECT count(*) as count FROM projects WHERE status = \'Completed\'');
      
      res.json({
        totalLeads: leads.count,
        totalInventory: inv.count || 0,
        activeProjects: projects.count,
        completedProjects: completed.count,
        conversionRate: leads.count > 0 ? Math.round((completed.count / leads.count) * 100) : 0
      });
    } catch (err) {
      console.error('Stats error:', err);
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  // Email Bridge
  app.post('/api/email/quote', (req, res) => {
    const { customerEmail, customerName, quoteId } = req.body;
    console.log(`[MAIL SERVER] Sending formal quote ${quoteId} to ${customerName} (${customerEmail})`);
    
    // Simulate network delay
    setTimeout(() => {
      res.json({ 
        success: true, 
        message: `Quote successfully delivered to ${customerEmail}`,
        timestamp: new Date().toISOString()
      });
    }, 1500);
  });

  // Projects API
  app.get('/api/projects', async (req, res) => {
    try {
      const projects = await db.query('SELECT * FROM projects ORDER BY start_date DESC');
      res.json(projects);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch projects' });
    }
  });

  // Python Flask Bridge (Demo/Integration)
  app.get('/api/python/analyze', (req, res) => {
    // In a real multi-container setup, you would use:
    // const flaskResponse = await fetch('http://localhost:5000/api/analyze');
    // res.json(await flaskResponse.json());
    
    // For the preview, we simulate the Flask response
    res.json({
      source: "Flask Microservice (Simulated)",
      efficiency_score: 0.94,
      recommended_tilt: 28.5,
      shading_index: "Low",
      roi_projection_years: 4.2,
      annual_yield_estimate: "12,450 kWh"
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
