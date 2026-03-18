const http = require('http');
const url = require('url');

let students = [];


const send = (res, code, data) => {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
};

const validate = ({ name, email, course, year }) => {
  if (!name || !email || !course || !year) return "All fields required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Invalid email";
  if (year < 1 || year > 4) return "Year 1-4 only";
};

// server
http.createServer((req, res) => {
  const { pathname, query } = url.parse(req.url, true);
  const id = pathname.split('/')[2];

  // POST
  if (req.method === 'POST' && pathname === '/students') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      const data = JSON.parse(body);
      const err = validate(data);
      if (err) return send(res, 400, { success: false, message: err });

      const student = { id: Date.now().toString(), ...data };
      students.push(student);
      send(res, 201, { success: true, data: student });
    });
  }

  // GET all
  else if (req.method === 'GET' && pathname === '/students') {
    let result = students;

    if (query.year) result = result.filter(s => s.year == query.year);

    const page = +query.page || 1;
    const limit = +query.limit || result.length;
    result = result.slice((page - 1) * limit, page * limit);

    send(res, 200, { success: true, data: result });
  }

  // GET one
  else if (req.method === 'GET' && pathname.startsWith('/students/')) {
    const s = students.find(x => x.id === id);
    if (!s) return send(res, 404, { success: false, message: "Not found" });
    send(res, 200, { success: true, data: s });
  }

  // PUT
  else if (req.method === 'PUT' && pathname.startsWith('/students/')) {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      const data = JSON.parse(body);
      const err = validate(data);
      if (err) return send(res, 400, { success: false, message: err });

      const i = students.findIndex(x => x.id === id);
      if (i === -1) return send(res, 404, { success: false, message: "Not found" });

      students[i] = { ...students[i], ...data };
      send(res, 200, { success: true, data: students[i] });
    });
  }

  // DELETE
  else if (req.method === 'DELETE' && pathname.startsWith('/students/')) {
    const i = students.findIndex(x => x.id === id);
    if (i === -1) return send(res, 404, { success: false, message: "Not found" });

    students.splice(i, 1);
    send(res, 200, { success: true, message: "Deleted" });
  }

  // 404
  else {
    send(res, 404, { success: false, message: "Route not found" });
  }

}).listen(3000, () => console.log("Server running on 3000"));