export async function fetchLeads() {
  const res = await fetch('/api/leads');
  if (!res.ok) throw new Error('Network response was not ok');
  return res.json();
}

export async function createLead(leadData: any) {
  const res = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(leadData),
  });
  if (!res.ok) throw new Error('Failed to create lead');
  return res.json();
}

export async function fetchInventory() {
  const res = await fetch('/api/inventory');
  if (!res.ok) throw new Error('Network response was not ok');
  return res.json();
}

export async function addInventoryItem(itemData: any) {
  const res = await fetch('/api/inventory', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(itemData),
  });
  if (!res.ok) throw new Error('Failed to add inventory item');
  return res.json();
}

export async function fetchProjects() {
  const res = await fetch('/api/projects');
  if (!res.ok) throw new Error('Network response was not ok');
  return res.json();
}

export async function convertLead(id: string | number) {
  const res = await fetch(`/api/leads/${id}/convert`, { method: 'POST' });
  if (!res.ok) throw new Error('Conversion failed');
  return res.json();
}

export async function createProjectInvoice(id: string | number, amount: number) {
  const res = await fetch(`/api/projects/${id}/invoice`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount })
  });
  if (!res.ok) throw new Error('Invoice generation failed');
  return res.json();
}

export async function sendQuoteEmail(data: { customerName: string; customerEmail: string; quoteId: string }) {
  const res = await fetch('/api/email/quote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Email delivery failed');
  return res.json();
}

export async function fetchStats() {
  const res = await fetch('/api/stats');
  if (!res.ok) throw new Error('Network response was not ok');
  return res.json();
}

export async function fetchSolarAnalysis() {
  const res = await fetch('/api/python/analyze');
  if (!res.ok) throw new Error('Network response was not ok');
  return res.json();
}

export async function fetchInvoices() {
  const res = await fetch('/api/invoices');
  if (!res.ok) throw new Error('Network response was not ok');
  return res.json();
}
