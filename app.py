from flask import Flask, render_template, request, jsonify, redirect, url_for, flash, session
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, logout_user, login_required, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
import os
import json
from datetime import datetime
import uuid

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///scid.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = 'static/uploads'

# Ensure upload folder exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

db = SQLAlchemy(app)
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'

# Database Models
class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(120), nullable=False)
    full_name = db.Column(db.String(120), nullable=False)
    phone = db.Column(db.String(20))
    is_ngo = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class NGO(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    name = db.Column(db.String(120), nullable=False)
    description = db.Column(db.Text, nullable=False)
    cause = db.Column(db.String(50), nullable=False)
    location = db.Column(db.String(100), nullable=False)
    contact_email = db.Column(db.String(120))
    contact_phone = db.Column(db.String(20))
    website = db.Column(db.String(200))
    logo = db.Column(db.String(200))
    banner = db.Column(db.String(200))
    volunteers_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Issue(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    issue_type = db.Column(db.String(50), nullable=False)
    priority = db.Column(db.String(20), default='Medium')
    latitude = db.Column(db.Float, nullable=False)
    longitude = db.Column(db.Float, nullable=False)
    address = db.Column(db.String(200))
    image_url = db.Column(db.String(200))
    status = db.Column(db.String(20), default='Open')
    reported_by = db.Column(db.Integer, db.ForeignKey('user.id'))
    adopted_by = db.Column(db.Integer, db.ForeignKey('ngo.id'))
    reported_date = db.Column(db.DateTime, default=datetime.utcnow)
    resolved_date = db.Column(db.DateTime)

class Event(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    ngo_id = db.Column(db.Integer, db.ForeignKey('ngo.id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    date = db.Column(db.DateTime, nullable=False)
    location = db.Column(db.String(200), nullable=False)
    max_volunteers = db.Column(db.Integer)
    current_volunteers = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Volunteer(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    ngo_id = db.Column(db.Integer, db.ForeignKey('ngo.id'), nullable=False)
    joined_at = db.Column(db.DateTime, default=datetime.utcnow)

class EventRegistration(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    event_id = db.Column(db.Integer, db.ForeignKey('event.id'), nullable=False)
    registered_at = db.Column(db.DateTime, default=datetime.utcnow)

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# Routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/ngos')
def ngos():
    return render_template('ngos.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        data = request.get_json()
        user = User.query.filter_by(email=data['email']).first()
        if user and check_password_hash(user.password_hash, data['password']):
            login_user(user)
            return jsonify({'success': True, 'redirect': url_for('dashboard')})
        return jsonify({'success': False, 'message': 'Invalid email or password'})
    return render_template('login.html')

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        data = request.get_json()
        
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'success': False, 'message': 'Email already registered'})
        
        if User.query.filter_by(username=data['username']).first():
            return jsonify({'success': False, 'message': 'Username already taken'})
        
        user = User(
            username=data['username'],
            email=data['email'],
            password_hash=generate_password_hash(data['password']),
            full_name=data['full_name'],
            phone=data.get('phone', ''),
            is_ngo=data.get('is_ngo', False)
        )
        db.session.add(user)
        db.session.commit()
        
        login_user(user)
        return jsonify({'success': True, 'redirect': url_for('dashboard')})
    
    return render_template('register.html')

@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('index'))

@app.route('/dashboard')
@login_required
def dashboard():
    if current_user.is_ngo:
        ngo = NGO.query.filter_by(user_id=current_user.id).first()
        if ngo:
            return render_template('ngo_dashboard.html', ngo=ngo)
        else:
            # If NGO user doesn't have a profile, redirect to create NGO profile
            return redirect(url_for('create_ngo_profile'))
    else:
        return render_template('user_dashboard.html')

@app.route('/create-ngo-profile', methods=['GET', 'POST'])
@login_required
def create_ngo_profile():
    if not current_user.is_ngo:
        return redirect(url_for('dashboard'))
    
    if request.method == 'POST':
        data = request.get_json()
        
        ngo = NGO(
            user_id=current_user.id,
            name=data['name'],
            description=data['description'],
            cause=data['cause'],
            location=data['location'],
            contact_email=data.get('contact_email', current_user.email),
            contact_phone=data.get('contact_phone', current_user.phone),
            website=data.get('website', '')
        )
        
        db.session.add(ngo)
        db.session.commit()
        
        return jsonify({'success': True, 'redirect': url_for('dashboard')})
    
    return render_template('create_ngo_profile.html')

# API Routes
@app.route('/api/issues', methods=['GET'])
def get_issues():
    issues = Issue.query.all()
    return jsonify([{
        'id': issue.id,
        'title': issue.title,
        'description': issue.description,
        'issue_type': issue.issue_type,
        'priority': issue.priority,
        'latitude': issue.latitude,
        'longitude': issue.longitude,
        'location': issue.address,
        'image_url': issue.image_url,
        'status': issue.status,
        'reported_date': issue.reported_date.isoformat(),
        'reported_by': issue.reported_by
    } for issue in issues])

@app.route('/api/issues', methods=['POST'])
@login_required
def create_issue():
    data = request.get_json()
    
    issue = Issue(
        title=data['title'],
        description=data['description'],
        issue_type=data.get('issue_type', 'General'),
        priority=data.get('priority', 'Medium'),
        latitude=float(data['latitude']),
        longitude=float(data['longitude']),
        address=data.get('address', ''),
        image_url=data.get('image_url', ''),
        reported_by=current_user.id
    )
    
    db.session.add(issue)
    db.session.commit()
    
    return jsonify({'success': True, 'issue_id': issue.id})

@app.route('/api/ngos', methods=['GET'])
def get_ngos():
    ngos = NGO.query.all()
    return jsonify([{
        'id': ngo.id,
        'name': ngo.name,
        'description': ngo.description,
        'cause': ngo.cause,
        'location': ngo.location,
        'contact_email': ngo.contact_email,
        'contact_phone': ngo.contact_phone,
        'website': ngo.website,
        'logo': ngo.logo,
        'banner': ngo.banner,
        'volunteers_count': ngo.volunteers_count,
        'created_at': ngo.created_at.isoformat()
    } for ngo in ngos])

@app.route('/api/ngos', methods=['POST'])
@login_required
def create_ngo():
    if not current_user.is_ngo:
        return jsonify({'success': False, 'message': 'Only NGO accounts can create NGO profiles'})
    
    data = request.get_json()
    
    ngo = NGO(
        user_id=current_user.id,
        name=data['name'],
        description=data['description'],
        cause=data['cause'],
        location=data['location'],
        contact_email=data.get('contact_email', ''),
        contact_phone=data.get('contact_phone', ''),
        website=data.get('website', ''),
        logo=data.get('logo', ''),
        banner=data.get('banner', '')
    )
    
    db.session.add(ngo)
    db.session.commit()
    
    return jsonify({'success': True, 'ngo_id': ngo.id})

@app.route('/api/ngos/<int:ngo_id>/join', methods=['POST'])
@login_required
def join_ngo(ngo_id):
    existing = Volunteer.query.filter_by(user_id=current_user.id, ngo_id=ngo_id).first()
    if existing:
        return jsonify({'success': False, 'message': 'Already a volunteer for this NGO'})
    
    volunteer = Volunteer(user_id=current_user.id, ngo_id=ngo_id)
    db.session.add(volunteer)
    
    # Update volunteer count
    ngo = NGO.query.get(ngo_id)
    ngo.volunteers_count += 1
    
    db.session.commit()
    
    return jsonify({'success': True})

@app.route('/api/events', methods=['GET'])
def get_events():
    events = Event.query.all()
    return jsonify([{
        'id': event.id,
        'ngo_id': event.ngo_id,
        'title': event.title,
        'description': event.description,
        'date': event.date.isoformat(),
        'location': event.location,
        'max_volunteers': event.max_volunteers,
        'current_volunteers': event.current_volunteers,
        'created_at': event.created_at.isoformat()
    } for event in events])

@app.route('/api/events', methods=['POST'])
@login_required
def create_event():
    ngo = NGO.query.filter_by(user_id=current_user.id).first()
    if not ngo:
        return jsonify({'success': False, 'message': 'NGO profile not found'})
    
    data = request.get_json()
    
    event = Event(
        ngo_id=ngo.id,
        title=data['title'],
        description=data['description'],
        date=datetime.fromisoformat(data['date']),
        location=data['location'],
        max_volunteers=data.get('max_volunteers')
    )
    
    db.session.add(event)
    db.session.commit()
    
    return jsonify({'success': True, 'event_id': event.id})

@app.route('/api/events/<int:event_id>/register', methods=['POST'])
@login_required
def register_event(event_id):
    existing = EventRegistration.query.filter_by(user_id=current_user.id, event_id=event_id).first()
    if existing:
        return jsonify({'success': False, 'message': 'Already registered for this event'})
    
    registration = EventRegistration(user_id=current_user.id, event_id=event_id)
    db.session.add(registration)
    
    # Update volunteer count
    event = Event.query.get(event_id)
    event.current_volunteers += 1
    
    db.session.commit()
    
    return jsonify({'success': True})

@app.route('/api/stats')
def get_stats():
    total_issues = Issue.query.count()
    resolved_issues = Issue.query.filter_by(status='Resolved').count()
    total_ngos = NGO.query.count()
    total_volunteers = Volunteer.query.count()
    
    return jsonify({
        'total_issues': total_issues,
        'resolved_issues': resolved_issues,
        'total_ngos': total_ngos,
        'total_volunteers': total_volunteers
    })

@app.route('/api/user/ngos')
@login_required
def get_user_ngos():
    volunteers = Volunteer.query.filter_by(user_id=current_user.id).all()
    ngos = []
    for volunteer in volunteers:
        ngo = NGO.query.get(volunteer.ngo_id)
        if ngo:
            ngos.append({
                'id': ngo.id,
                'name': ngo.name,
                'cause': ngo.cause,
                'location': ngo.location,
                'joined_at': volunteer.joined_at.isoformat()
            })
    return jsonify(ngos)

@app.route('/api/user/events')
@login_required
def get_user_events():
    registrations = EventRegistration.query.filter_by(user_id=current_user.id).all()
    events = []
    for registration in registrations:
        event = Event.query.get(registration.event_id)
        if event and event.date > datetime.utcnow():
            ngo = NGO.query.get(event.ngo_id)
            events.append({
                'id': event.id,
                'title': event.title,
                'date': event.date.isoformat(),
                'location': event.location,
                'ngo_name': ngo.name if ngo else 'Unknown NGO'
            })
    return jsonify(events)

@app.route('/api/user/events/total')
@login_required
def get_user_total_events():
    count = EventRegistration.query.filter_by(user_id=current_user.id).count()
    return jsonify({'count': count})

# NGO Dashboard API endpoints
@app.route('/api/ngos/current')
@login_required
def get_current_ngo():
    if not current_user.is_ngo:
        return jsonify({'error': 'Not authenticated as NGO'}), 401
    
    ngo = NGO.query.filter_by(user_id=current_user.id).first()
    if not ngo:
        return jsonify({'error': 'NGO profile not found'}), 404
    
    return jsonify({
        'id': ngo.id,
        'name': ngo.name,
        'description': ngo.description,
        'contact_email': ngo.contact_email,
        'phone': ngo.contact_phone,
        'address': ngo.location,
        'cause': ngo.cause
    })

@app.route('/api/ngos/stats')
@login_required
def get_ngo_stats():
    if not current_user.is_ngo:
        return jsonify({'error': 'Not authenticated as NGO'}), 401
    
    ngo = NGO.query.filter_by(user_id=current_user.id).first()
    if not ngo:
        return jsonify({'error': 'NGO profile not found'}), 404
    
    # Get total events created by this NGO
    total_events = Event.query.filter_by(ngo_id=ngo.id).count()
    
    # Get total volunteers (users who joined this NGO)
    total_volunteers = Volunteer.query.filter_by(ngo_id=ngo.id).count()
    
    # Get adopted issues
    adopted_issues = Issue.query.filter_by(adopted_by=ngo.id).count()
    
    # Get resolved issues
    resolved_issues = Issue.query.filter_by(adopted_by=ngo.id, status='Resolved').count()
    
    return jsonify({
        'total_events': total_events,
        'total_volunteers': total_volunteers,
        'adopted_issues': adopted_issues,
        'resolved_issues': resolved_issues
    })

@app.route('/api/ngos/events')
@login_required
def get_ngo_events():
    if not current_user.is_ngo:
        return jsonify({'error': 'Not authenticated as NGO'}), 401
    
    ngo = NGO.query.filter_by(user_id=current_user.id).first()
    if not ngo:
        return jsonify({'error': 'NGO profile not found'}), 404
    
    events = Event.query.filter_by(ngo_id=ngo.id).order_by(Event.date.desc()).all()
    
    events_data = []
    for event in events:
        registered_count = EventRegistration.query.filter_by(event_id=event.id).count()
        events_data.append({
            'id': event.id,
            'title': event.title,
            'description': event.description,
            'date': event.date.strftime('%Y-%m-%d'),
            'time': event.date.strftime('%H:%M'),
            'location': event.location,
            'max_volunteers': event.max_volunteers,
            'registered_volunteers': registered_count
        })
    
    return jsonify(events_data)

@app.route('/api/ngos/adopted-issues')
@login_required
def get_ngo_adopted_issues():
    if not current_user.is_ngo:
        return jsonify({'error': 'Not authenticated as NGO'}), 401
    
    ngo = NGO.query.filter_by(user_id=current_user.id).first()
    if not ngo:
        return jsonify({'error': 'NGO profile not found'}), 404
    
    issues = Issue.query.filter_by(adopted_by=ngo.id).order_by(Issue.reported_date.desc()).all()
    
    issues_data = []
    for issue in issues:
        issues_data.append({
            'id': issue.id,
            'title': issue.title,
            'description': issue.description,
            'location': issue.location,
            'priority': issue.priority,
            'status': issue.status,
            'reported_date': issue.reported_date.strftime('%Y-%m-%d'),
            'image_url': issue.image_url
        })
    
    return jsonify(issues_data)

@app.route('/api/ngos/volunteers')
@login_required
def get_ngo_volunteers():
    if not current_user.is_ngo:
        return jsonify({'error': 'Not authenticated as NGO'}), 401
    
    ngo = NGO.query.filter_by(user_id=current_user.id).first()
    if not ngo:
        return jsonify({'error': 'NGO profile not found'}), 404
    
    volunteers = Volunteer.query.filter_by(ngo_id=ngo.id).join(User).all()
    
    volunteers_data = []
    for volunteer in volunteers:
        events_attended = EventRegistration.query.filter_by(user_id=volunteer.user_id).count()
        volunteers_data.append({
            'id': volunteer.user_id,
            'first_name': volunteer.user.first_name,
            'last_name': volunteer.user.last_name,
            'email': volunteer.user.email,
            'phone': volunteer.user.phone,
            'joined_date': volunteer.joined_at.strftime('%Y-%m-%d'),
            'events_attended': events_attended
        })
    
    return jsonify(volunteers_data)

@app.route('/api/ngos/profile', methods=['PUT'])
@login_required
def update_ngo_profile():
    if not current_user.is_ngo:
        return jsonify({'error': 'Not authenticated as NGO'}), 401
    
    ngo = NGO.query.filter_by(user_id=current_user.id).first()
    if not ngo:
        return jsonify({'error': 'NGO profile not found'}), 404
    
    data = request.get_json()
    
    ngo.name = data.get('name', ngo.name)
    ngo.description = data.get('description', ngo.description)
    ngo.contact_email = data.get('contact_email', ngo.contact_email)
    ngo.contact_phone = data.get('phone', ngo.contact_phone)
    ngo.location = data.get('address', ngo.location)
    
    db.session.commit()
    
    return jsonify({'message': 'Profile updated successfully'})

@app.route('/api/issues/<int:issue_id>/adopt', methods=['POST'])
@login_required
def adopt_issue(issue_id):
    if not current_user.is_ngo:
        return jsonify({'error': 'Not authenticated as NGO'}), 401
    
    ngo = NGO.query.filter_by(user_id=current_user.id).first()
    if not ngo:
        return jsonify({'error': 'NGO profile not found'}), 404
    
    issue = Issue.query.get_or_404(issue_id)
    
    if issue.status != 'Open':
        return jsonify({'error': 'Issue is not available for adoption'}), 400
    
    issue.adopted_by = ngo.id
    issue.status = 'Adopted'
    db.session.commit()
    
    return jsonify({'message': 'Issue adopted successfully'})

@app.route('/api/issues/<int:issue_id>/resolve', methods=['POST'])
@login_required
def resolve_issue(issue_id):
    if not current_user.is_ngo:
        return jsonify({'error': 'Not authenticated as NGO'}), 401
    
    ngo = NGO.query.filter_by(user_id=current_user.id).first()
    if not ngo:
        return jsonify({'error': 'NGO profile not found'}), 404
    
    issue = Issue.query.get_or_404(issue_id)
    
    if issue.adopted_by != ngo.id:
        return jsonify({'error': 'Not authorized to resolve this issue'}), 403
    
    issue.status = 'Resolved'
    issue.resolved_date = datetime.utcnow()
    db.session.commit()
    
    return jsonify({'message': 'Issue resolved successfully'})

@app.route('/api/upload', methods=['POST'])
@login_required
def upload_file():
    if 'file' not in request.files:
        return jsonify({'success': False, 'message': 'No file provided'})
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'success': False, 'message': 'No file selected'})
    
    if file:
        filename = secure_filename(f"{uuid.uuid4()}_{file.filename}")
        file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
        return jsonify({'success': True, 'filename': filename})
    
    return jsonify({'success': False, 'message': 'Upload failed'})

# Error handlers
@app.errorhandler(404)
def not_found_error(error):
    return render_template('404.html'), 404

@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    return render_template('500.html'), 500

def create_sample_data():
    """Create sample data for testing if database is empty"""
    if Issue.query.count() == 0:
        # Create sample issues
        sample_issues = [
            Issue(
                title="Garbage Pile on Marina Beach",
                description="Large pile of garbage near the entrance of Marina Beach. Needs immediate attention.",
                issue_type="Cleanliness",
                priority="High",
                status="Open",
                latitude=13.0827,
                longitude=80.2707,
                address="Marina Beach, Chennai",
                image_url=""
            ),
            Issue(
                title="Broken Street Light",
                description="Street light not working on Anna Salai near T Nagar.",
                issue_type="Infrastructure",
                priority="Medium",
                status="Open",
                latitude=13.0478,
                longitude=80.2425,
                address="Anna Salai, T Nagar, Chennai",
                image_url=""
            ),
            Issue(
                title="Pothole on Main Road",
                description="Deep pothole causing traffic issues on Mount Road.",
                issue_type="Road Safety",
                priority="High",
                status="Open",
                latitude=13.0827,
                longitude=80.2707,
                address="Mount Road, Chennai",
                image_url=""
            )
        ]
        
        for issue in sample_issues:
            db.session.add(issue)
        
        db.session.commit()
        print("Sample issues created!")
    
    if NGO.query.count() == 0:
        # Create sample NGOs
        sample_ngos = [
            NGO(
                user_id=1,  # This will be updated when we create a user
                name="Chennai Clean Initiative",
                description="Dedicated to keeping Chennai clean and beautiful through community engagement and regular cleanup drives.",
                cause="Cleanliness",
                location="Central Chennai",
                contact_email="info@chennaiclean.org",
                contact_phone="+91 44 1234 5678",
                website="https://chennaiclean.org",
                volunteers_count=45
            ),
            NGO(
                user_id=1,
                name="Road Safety Warriors",
                description="Working to improve road safety in Chennai through awareness campaigns and infrastructure advocacy.",
                cause="Road Safety",
                location="South Chennai",
                contact_email="contact@roadsafetywarriors.org",
                contact_phone="+91 44 2345 6789",
                website="https://roadsafetywarriors.org",
                volunteers_count=32
            ),
            NGO(
                user_id=1,
                name="Green Chennai Foundation",
                description="Promoting urban greening and environmental conservation in Chennai through tree planting and maintenance.",
                cause="Urban Greening",
                location="North Chennai",
                contact_email="hello@greenchennai.org",
                contact_phone="+91 44 3456 7890",
                website="https://greenchennai.org",
                volunteers_count=28
            )
        ]
        
        for ngo in sample_ngos:
            db.session.add(ngo)
        
        db.session.commit()
        print("Sample NGOs created!")

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        create_sample_data()
    app.run(debug=True, host='0.0.0.0', port=5000)
