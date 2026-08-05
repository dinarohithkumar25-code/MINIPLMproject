const db = require('../config/database');
const bcrypt = require('bcryptjs');

async function seed() {
  console.log('🌱 Starting database seeding for MiniPLM (Module 15 sample data)...');

  // Clear existing data
  await db.exec(`
    DELETE FROM ecr_attachments;
    DELETE FROM engineering_change_requests;
    DELETE FROM bill_of_materials;
    DELETE FROM document_versions;
    DELETE FROM documents;
    DELETE FROM products;
    DELETE FROM activity_logs;
    DELETE FROM notifications;
    DELETE FROM users;
    DELETE FROM roles;
  `);

  // 1. Roles
  const roles = [
    { id: 1, name: 'Admin', description: 'Full system access and administration' },
    { id: 2, name: 'Engineer', description: 'Can manage products, documents, BOMs, and submit ECRs' },
    { id: 3, name: 'Manager', description: 'Can review, approve, reject ECRs and view reports' },
    { id: 4, name: 'Viewer', description: 'Read-only access to products, docs, and BOMs' }
  ];

  for (const r of roles) {
    await db.prepare('INSERT INTO roles (id, name, description) VALUES (?, ?, ?)').run(r.id, r.name, r.description);
  }

  // 2. Users (20 Users)
  const defaultPasswordHash = bcrypt.hashSync('Password123!', 10);
  
  const userTemplates = [
    { username: 'admin', email: 'admin@miniplm.com', first_name: 'Alex', last_name: 'Vance', role_id: 1, department: 'IT Administration' },
    { username: 'manager_sarah', email: 'sarah.connor@miniplm.com', first_name: 'Sarah', last_name: 'Connor', role_id: 3, department: 'Engineering Management' },
    { username: 'manager_david', email: 'david.miller@miniplm.com', first_name: 'David', last_name: 'Miller', role_id: 3, department: 'Quality Assurance' },
    { username: 'eng_john', email: 'john.doe@miniplm.com', first_name: 'John', last_name: 'Doe', role_id: 2, department: 'Mechanical Engineering' },
    { username: 'eng_elena', email: 'elena.rostova@miniplm.com', first_name: 'Elena', last_name: 'Rostova', role_id: 2, department: 'Electrical Engineering' },
    { username: 'eng_marcus', email: 'marcus.wright@miniplm.com', first_name: 'Marcus', last_name: 'Wright', role_id: 2, department: 'R&D Design' },
    { username: 'eng_rachel', email: 'rachel.green@miniplm.com', first_name: 'Rachel', last_name: 'Green', role_id: 2, department: 'Systems Engineering' },
    { username: 'eng_chen', email: 'wei.chen@miniplm.com', first_name: 'Wei', last_name: 'Chen', role_id: 2, department: 'CAD & Prototyping' },
    { username: 'eng_priya', email: 'priya.sharma@miniplm.com', first_name: 'Priya', last_name: 'Sharma', role_id: 2, department: 'Firmware & Embedded' },
    { username: 'eng_carlos', email: 'carlos.mendez@miniplm.com', first_name: 'Carlos', last_name: 'Mendez', role_id: 2, department: 'Tooling Engineering' },
    { username: 'viewer_tom', email: 'tom.hanks@miniplm.com', first_name: 'Tom', last_name: 'Hanks', role_id: 4, department: 'Procurement' },
    { username: 'viewer_lisa', email: 'lisa.kudrow@miniplm.com', first_name: 'Lisa', last_name: 'Kudrow', role_id: 4, department: 'Sales & Marketing' },
    { username: 'viewer_james', email: 'james.wilson@miniplm.com', first_name: 'James', last_name: 'Wilson', role_id: 4, department: 'Assembly Operations' },
    { username: 'viewer_nora', email: 'nora.fatehi@miniplm.com', first_name: 'Nora', last_name: 'Fatehi', role_id: 4, department: 'Compliance & Safety' },
    { username: 'viewer_oliver', email: 'oliver.queen@miniplm.com', first_name: 'Oliver', last_name: 'Queen', role_id: 4, department: 'Supply Chain' },
    { username: 'eng_hannah', email: 'hannah.abbott@miniplm.com', first_name: 'Hannah', last_name: 'Abbott', role_id: 2, department: 'Testing & Validation' },
    { username: 'eng_bruce', email: 'bruce.wayne@miniplm.com', first_name: 'Bruce', last_name: 'Wayne', role_id: 2, department: 'Advanced Composites' },
    { username: 'manager_clark', email: 'clark.kent@miniplm.com', first_name: 'Clark', last_name: 'Kent', role_id: 3, department: 'Plant Operations' },
    { username: 'viewer_diana', email: 'diana.prince@miniplm.com', first_name: 'Diana', last_name: 'Prince', role_id: 4, department: 'Executive Director' },
    { username: 'admin_barry', email: 'barry.allen@miniplm.com', first_name: 'Barry', last_name: 'Allen', role_id: 1, department: 'DevOps & Security' }
  ];

  for (const u of userTemplates) {
    await db.prepare(`
      INSERT INTO users (username, email, password_hash, first_name, last_name, role_id, department)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(u.username, u.email, defaultPasswordHash, u.first_name, u.last_name, u.role_id, u.department);
  }

  // 3. Products (30 Products)
  const categories = ['Aerospace', 'Automotive', 'Electronics', 'Industrial Robotics', 'Medical Devices', 'Energy & Power'];
  const statuses = ['Draft', 'In Review', 'Approved', 'Obsolete'];
  const engineerIds = [4, 5, 6, 7, 8, 9, 10, 16, 17]; // User IDs of engineers

  for (let i = 1; i <= 30; i++) {
    const prdId = `PRD-${String(i).padStart(4, '0')}`;
    const category = categories[i % categories.length];
    const ownerId = engineerIds[i % engineerIds.length];
    const status = statuses[i % statuses.length];
    const name = `${category} ${['Control Unit', 'Actuator Subsystem', 'Sensor Array', 'High-Power Inverter', 'Cooling Manifold', 'Chassis Frame', 'Hydraulic Pump', 'Optical Enclosure'][i % 8]} V${(i % 3) + 1}.0`;
    const description = `High reliability ${category.toLowerCase()} component designed for industrial PLM lifecycle testing and precision manufacturing tolerances.`;

    await db.prepare(`
      INSERT INTO products (id, name, description, category, owner_id, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(prdId, name, description, category, ownerId, status);
  }

  // 4. Documents & Document Versions (100 Documents)
  const fileTypes = ['PDF', 'STEP', 'DWG', 'DXF', 'STL', 'DOCX', 'XLSX', 'PNG', 'JPG'];
  const docNames = [
    '3D CAD Solid Model', '2D Technical Drawing', 'Schematic Diagram', 
    'FEA Stress Analysis Report', 'Material Safety Data Sheet', 'Assembly Standard Operating Procedure', 
    'Quality Inspection Plan', 'Bill of Materials Specification', 'Thermal Simulation Results', 'Component Data Sheet'
  ];

  let docCount = 0;
  for (let i = 1; i <= 30; i++) {
    const prdId = `PRD-${String(i).padStart(4, '0')}`;
    const numDocs = (i <= 10) ? 4 : 3;
    
    for (let j = 1; j <= numDocs; j++) {
      docCount++;
      const docId = `DOC-${String(docCount).padStart(4, '0')}`;
      const fileType = fileTypes[docCount % fileTypes.length];
      const name = `${docNames[j % docNames.length]} - ${docId}`;
      const desc = `Engineering documentation for product ${prdId}. Verified against ISO 9001 specs.`;
      const uploadedBy = engineerIds[docCount % engineerIds.length];
      const versionsCount = (docCount % 3) + 1;
      const currentVersion = `${versionsCount}.0`;
      const filePath = `/uploads/samples/${docId.toLowerCase()}_v${currentVersion}.${fileType.toLowerCase()}`;

      await db.prepare(`
        INSERT INTO documents (id, product_id, name, description, file_type, file_path, uploaded_by, current_version)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(docId, prdId, name, desc, fileType, filePath, uploadedBy, currentVersion);

      for (let v = 1; v <= versionsCount; v++) {
        const vNum = `${v}.0`;
        const vPath = `/uploads/samples/${docId.toLowerCase()}_v${vNum}.${fileType.toLowerCase()}`;
        const vDesc = v === 1 ? 'Initial engineering release.' : `Revision ${vNum}: Updated dimensions and updated clearance tolerance.`;
        const fileSize = Math.floor(Math.random() * 5000000) + 150000;
        await db.prepare(`
          INSERT INTO document_versions (document_id, version_number, file_path, uploaded_by, change_description, file_size)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(docId, vNum, vPath, uploadedBy, vDesc, fileSize);
      }
    }
  }

  // 5. Bill of Materials (BOM) (50 BOM items)
  const parts = [
    { name: 'M8 Stainless Steel Hex Bolt', material: '316 Stainless Steel', unit: 'pcs', cost: 1.25, supplier: 'FastenerCorp LLC' },
    { name: 'Precision Ball Bearing 6204-ZZ', material: 'Chrome Steel', unit: 'pcs', cost: 8.50, supplier: 'SKF Motion Group' },
    { name: 'Aluminum Heatsink Extrusion 150mm', material: 'AL 6061-T6', unit: 'pcs', cost: 24.00, supplier: 'AluTech Systems' },
    { name: 'Silicone O-Ring Gasket #214', material: 'Fluorosilicone', unit: 'pcs', cost: 0.85, supplier: 'Seals Unlimited' },
    { name: 'PCB Controller Board Assembly', material: 'FR4 Multi-Layer', unit: 'pcs', cost: 115.00, supplier: 'FlexCircuits Inc' },
    { name: 'High-Torque Stepper Motor NEMA 23', material: 'Neodymium Iron Boron', unit: 'pcs', cost: 45.00, supplier: 'Oriental Motor Co' },
    { name: 'Carbon Fiber Structural Tube 25mm OD', material: '3K Carbon Composite', unit: 'meter', cost: 38.50, supplier: 'CompositeTech Supplies' },
    { name: 'Wiring Harness with Deutsch Connector', material: 'Copper / PVC Sleeving', unit: 'set', cost: 18.20, supplier: 'Amphenol Cables' },
    { name: 'Polycarbonate Transparent Housing', material: 'Lexan PC', unit: 'pcs', cost: 14.75, supplier: 'Plastics Direct' },
    { name: 'Hydraulic Pressure Valve Block', material: 'Forged Alloy Steel', unit: 'pcs', cost: 185.00, supplier: 'Bosch Rexroth' }
  ];

  let bomCount = 0;
  for (let i = 1; i <= 25; i++) {
    const prdId = `PRD-${String(i).padStart(4, '0')}`;
    const bomNumber = `BOM-${prdId}-01`;
    for (let k = 0; k < 2; k++) {
      bomCount++;
      const p = parts[(bomCount - 1) % parts.length];
      const partNo = `PART-${String(bomCount).padStart(5, '0')}`;
      const qty = (bomCount % 4) + 1;
      const createdBy = engineerIds[bomCount % engineerIds.length];

      await db.prepare(`
        INSERT INTO bill_of_materials (bom_number, product_id, part_number, part_name, material, quantity, unit, supplier, cost, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(bomNumber, prdId, partNo, p.name, p.material, qty, p.unit, p.supplier, p.cost, createdBy);
    }
  }

  // 6. Engineering Change Requests (ECR) (20 ECRs)
  const ecrPriorities = ['Low', 'Medium', 'High', 'Critical'];
  const ecrStatuses = ['Pending', 'Under Review', 'Approved', 'Rejected', 'Closed'];
  const managerIds = [2, 3, 18];

  for (let i = 1; i <= 20; i++) {
    const ecrId = `ECR-${String(i).padStart(4, '0')}`;
    const prdId = `PRD-${String(i).padStart(4, '0')}`;
    const title = `ECO Revision for ${prdId} Thermal Management & Mounting Flange`;
    const requestedBy = engineerIds[i % engineerIds.length];
    const assignedTo = managerIds[i % managerIds.length];
    const priority = ecrPriorities[i % ecrPriorities.length];
    const status = ecrStatuses[i % ecrStatuses.length];
    const reason = `Field reports indicated structural resonance at 120Hz operating frequency. Recommended widening flange thickness by 2.5mm and upgrading bolt torque rating.`;
    const comments = (status === 'Approved') ? 'Approved. Engineering drawing updated and sent to production tooling.' :
                     (status === 'Rejected') ? 'Rejected due to cost impact on existing casting mold.' :
                     'Under engineering safety evaluation.';
    const reviewedBy = (status === 'Approved' || status === 'Rejected') ? assignedTo : null;
    const reviewedAt = (reviewedBy) ? new Date().toISOString() : null;

    await db.prepare(`
      INSERT INTO engineering_change_requests (id, title, product_id, requested_by, assigned_to, reason, priority, status, comments, reviewed_by, reviewed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(ecrId, title, prdId, requestedBy, assignedTo, reason, priority, status, comments, reviewedBy, reviewedAt);

    const docId = `DOC-${String(i).padStart(4, '0')}`;
    await db.prepare('INSERT INTO ecr_attachments (ecr_id, document_id) VALUES (?, ?)').run(ecrId, docId);
  }

  // 7. Activity Logs
  const initialLogs = [
    { user_id: 1, action: 'User Login', module: 'Authentication', details: 'Admin user logged in from primary workstation', ip_address: '192.168.1.100' },
    { user_id: 4, action: 'Product Created', module: 'Products', details: 'Created Product PRD-0001: Aerospace Control Unit', ip_address: '192.168.1.104' },
    { user_id: 5, action: 'Document Uploaded', module: 'Documents', details: 'Uploaded DOC-0001 Version 1.0 for PRD-0001', ip_address: '192.168.1.105' },
    { user_id: 6, action: 'BOM Modified', module: 'BOM', details: 'Added 2 components to BOM-PRD-0001-01', ip_address: '192.168.1.106' },
    { user_id: 4, action: 'Version Updated', module: 'Documents', details: 'Updated DOC-0001 to Version 2.0', ip_address: '192.168.1.104' },
    { user_id: 4, action: 'Engineering Change Submitted', module: 'ECR', details: 'Submitted ECR-0001 for PRD-0001', ip_address: '192.168.1.104' },
    { user_id: 2, action: 'Engineering Change Approved', module: 'ECR', details: 'Manager Sarah approved ECR-0001', ip_address: '192.168.1.102' }
  ];

  for (const log of initialLogs) {
    await db.prepare(`
      INSERT INTO activity_logs (user_id, action, module, details, ip_address)
      VALUES (?, ?, ?, ?, ?)
    `).run(log.user_id, log.action, log.module, log.details, log.ip_address);
  }

  // 8. Notifications
  const sampleNotifications = [
    { user_id: 4, title: 'ECR Approved', message: 'Your ECR-0001 has been approved by Sarah Connor.', type: 'success' },
    { user_id: 2, title: 'New ECR Pending Review', message: 'ECR-0002 requires your manager review.', type: 'warning' },
    { user_id: 5, title: 'Document Version Released', message: 'DOC-0005 Version 2.0 has been published.', type: 'info' }
  ];

  for (const n of sampleNotifications) {
    await db.prepare(`
      INSERT INTO notifications (user_id, title, message, type)
      VALUES (?, ?, ?, ?)
    `).run(n.user_id, n.title, n.message, n.type);
  }

  console.log('✅ MiniPLM Database Seeding Completed Successfully!');
  console.log('   - 4 Roles initialized');
  console.log('   - 20 Users populated (Default password: Password123!)');
  console.log('   - 30 Products created');
  console.log('   - 100 Engineering Documents with version history generated');
  console.log('   - 50 BOM items created with cost roll-up values');
  console.log('   - 20 Engineering Change Requests populated with workflow history');
}

if (require.main === module) {
  seed().catch(console.error);
}

module.exports = seed;
