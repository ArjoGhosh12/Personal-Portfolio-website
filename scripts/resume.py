"""Generate the one-page resume from supplied details with ReportLab."""
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
pdf=Canvas("public/Arjo-Ghosh.pdf",pagesize=A4)
pdf.setTitle("Arjo Ghosh | Software Developer")
def line(y,body,size=11,bold=False,color='#192937'):
    pdf.setFillColor(color)
    pdf.setFont('Helvetica-Bold' if bold else 'Helvetica',size)
    pdf.drawString(48,y,body)
def section(y,title):
    line(y,title.upper(),10,True,'#a6461e')
    pdf.setStrokeColor('#c1cad0')
    pdf.line(48,y-8,545,y-8)
line(762,'Arjo Ghosh',34,True)
line(733,'Software Developer   /   AI and Machine Learning Enthusiast',13)
line(712,'github.com/ArjoGhosh12')
pdf.linkURL('https://github.com/ArjoGhosh12',(48,709,190,726))
section(671,'Education')
line(640,'M.Tech in Computer Science and Engineering   /   IIT Bhubaneswar',12,True)
line(622,'Currently pursuing postgraduate studies')
line(594,'B.Tech in Information Technology',12,True)
line(576,'Government College of Engineering and Ceramic Technology, Kolkata')
section(534,'Selected projects')
for i,(name,desc) in enumerate([
('Orion','Connects voice recognition to desktop automation through a Windows dashboard.'),
('FloodWatch','Models flash flood risk using geospatial data, satellite observations and ensemble learning.'),
('VisionDrive','Combines YOLO, lane detection and depth estimation to assess collision risk.'),
('StudyPal','Uses retrieval-augmented generation to support students with study material.'),
('Ambiguity-Aware In-Car Copilot','Resolves ambiguous driver requests and plans routes in a simulated vehicle.')]):
    line(504-i*51,name,12,True)
    line(487-i*51,desc)
section(228,'Technical skills')
line(200,'Python, Java, C, C++, JavaScript, TypeScript, SQL')
line(182,'React, Next.js, Node.js, Express.js, FastAPI, MongoDB, Tailwind CSS')
line(164,'PyTorch, Scikit-learn, computer vision, RAG, YOLO, Git, Docker, Linux')
section(124,'Recognition')
line(96,'GATE CS   /   AIR 819 in 2026 and AIR 2313 in 2025')
line(78,'NSS Top Volunteer Award   /   First place in an inter-college quiz in West Bengal')
pdf.save()
