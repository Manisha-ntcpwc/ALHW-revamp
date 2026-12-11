// All seeded accounts share this password — it's a dev/demo fixture, not a
// real credential, so it's fine to hardcode here and hash on insert.
const SEED_PASSWORD = 'Welcome@123'

const users = [
  { loginId: 'ALHW_23', userName: 'A. Babu', designation: 'Asst. Engineer (Haddo/Aberdeen Jetty)', role: 'Nodal Officer', email: 'aloganathanbabu@gmail.com', phone: '9444238687', active: true },
  { loginId: 'ALHW_20', userName: 'A. Kuppusamy', designation: 'Executive Engineer (CSWD)', role: 'Nodal Officer', email: 'dcemechahw@and.nic.in', phone: '9474224517', active: true },
  { loginId: 'ALHW_44', userName: 'A. N. Raveendran', designation: 'Junior Engineer (Civil)', role: 'Site Officer', email: 'jecalhw-hb@mospi.gov.in', phone: '9434277880', active: true },
  { loginId: 'ALHW_46', userName: 'Afthar Khan T.K', designation: 'Asst. Engineer (Civil)', role: 'Site Officer', email: 'aedbalhw.kvt-ship@gov.in', phone: '9446041981', active: true },
  { loginId: 'ALHW_17', userName: 'Anish Muhammed', designation: 'Asst. Engineer (Civil)', role: 'Site Officer', email: 'alhwdlglipur@gmail.com', phone: '9474279336', active: true },
  { loginId: 'ALHW_38', userName: 'B. K. Renganathan', designation: 'Junior Engineer (Civil)', role: 'Site Officer', email: 'bkr.1983@and.nic.in', phone: '9474213298', active: true },
  { loginId: 'ALHW_21', userName: 'Bhudev Paul', designation: 'Asst. Engineer (Dry Dock)', role: 'Site Officer', email: 'bhudev.1970@and.nic.in', phone: '9434271948', active: true },
  { loginId: 'ALHW_16', userName: 'Dibyendu Saha', designation: 'Asst. Engineer (Civil)', role: 'Site Officer', email: 'saha.dibyendu@gov.in', phone: '9476076268', active: false },
  { loginId: 'ALHW_04', userName: 'E. Anjaiah', designation: 'EE (N&S)', role: 'Nodal Officer', email: 'dce1alhw@gmail.com', phone: '9434281359', active: true },
  { loginId: 'ALHW_24', userName: 'G. Balaraman', designation: 'Junior Engineer (Civil/Dry Dock)', role: 'Site Officer', email: 'g.balaraman@gov.in', phone: '9476025780', active: true },
  { loginId: 'ALHW_05', userName: 'H. Sharma', designation: 'Executive Engineer (Electrical)', role: 'Nodal Officer', email: 'hsharma@and.nic.in', phone: '9434288001', active: true },
  { loginId: 'ALHW_11', userName: 'J. K. Pillai', designation: 'Junior Engineer (Mechanical)', role: 'Site Officer', email: 'jkpillai@and.nic.in', phone: '9474200012', active: true },
  { loginId: 'ALHW_33', userName: 'K. Murugan', designation: 'Asst. Engineer (Civil)', role: 'Site Officer', email: 'kmurugan@gov.in', phone: '9476051234', active: false },
  { loginId: 'ALHW_07', userName: 'L. Rajan', designation: 'Executive Engineer (Civil)', role: 'Nodal Officer', email: 'lrajan@and.nic.in', phone: '9434270099', active: true },
  { loginId: 'ALHW_29', userName: 'M. Anandan', designation: 'Junior Engineer (Civil)', role: 'Site Officer', email: 'manandan@gov.in', phone: '9476034567', active: true },
  { loginId: 'ALHW_31', userName: 'N. Krishnamurthy', designation: 'Asst. Engineer (Electrical)', role: 'Site Officer', email: 'nkrishna@gov.in', phone: '9476011122', active: true },
  { loginId: 'ALHW_09', userName: 'P. Subramaniam', designation: 'Executive Engineer (Civil)', role: 'Nodal Officer', email: 'psubram@and.nic.in', phone: '9434261789', active: true },
  { loginId: 'ALHW_42', userName: 'R. Selvaraj', designation: 'Junior Engineer (Civil)', role: 'Site Officer', email: 'rselvaraj@and.nic.in', phone: '9474212233', active: false },
  { loginId: 'ALHW_15', userName: 'S. Venkataraman', designation: 'Asst. Engineer (Civil)', role: 'Site Officer', email: 'svenkat@gov.in', phone: '9476089900', active: true },
  { loginId: 'ALHW_02', userName: 'T. Ramachandran', designation: 'Chief Engineer', role: 'Nodal Officer', email: 'cealhw@and.nic.in', phone: '9434200001', active: true },
]

module.exports = users.map((u) => ({ ...u, password: SEED_PASSWORD }))
