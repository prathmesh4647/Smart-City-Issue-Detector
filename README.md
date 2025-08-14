# SCID - Smart City Issue Detector

A comprehensive civic engagement platform that connects citizens, NGOs, sponsors, and logistics providers to address community issues and drive positive change in Chennai.

## Features

### Core Functionality
- **Issue Reporting**: Citizens can report civic issues with location tracking
- **Live Issue Map**: Real-time visualization of reported issues across Chennai
- **NGO Management**: NGOs can adopt issues and organize community events
- **Volunteer Coordination**: Citizens can join NGOs and participate in events

### Hyperlocal Logistics & Sponsorship Marketplace
- **Project Creation**: NGOs can create community projects with funding requirements
- **Sponsorship System**: Corporate sponsors can fund community projects
- **Logistics Support**: Logistics providers can offer services for community projects
- **Project Tracking**: Real-time updates on project progress and funding status

## Technology Stack

- **Backend**: Flask (Python)
- **Database**: SQLite with SQLAlchemy ORM
- **Frontend**: HTML5, CSS3, JavaScript
- **Maps**: Leaflet.js for interactive mapping
- **Styling**: Custom CSS with modern design principles

## Database Models

### Core Models
- `User`: User accounts with role-based access
- `NGO`: Non-governmental organization profiles
- `Issue`: Civic issues reported by citizens
- `Event`: Community events organized by NGOs
- `Volunteer`: User-NGO relationships
- `EventRegistration`: User event participation

### Marketplace Models
- `Project`: Community projects created by NGOs
- `Sponsor`: Corporate sponsor profiles
- `LogisticsProvider`: Logistics service provider profiles
- `Sponsorship`: Funding relationships between sponsors and projects
- `LogisticsRequest`: Service requests between projects and providers
- `ProjectUpdate`: Progress updates for projects

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd SCID
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Run the application:
```bash
python app.py
```

4. Access the application at `http://localhost:5000`

## Usage

### For Citizens
1. Register an account
2. Report civic issues on the map
3. Join NGOs and participate in events
4. Track issue resolution progress

### For NGOs
1. Register as an NGO
2. Create community projects
3. Adopt reported issues
4. Organize events and manage volunteers
5. Update project progress

### For Sponsors
1. Register as a sponsor
2. Browse available projects
3. Fund projects that align with your CSR goals
4. Track project impact

### For Logistics Providers
1. Register as a logistics provider
2. Browse projects requiring logistics support
3. Offer services for community projects
4. Build reputation through successful deliveries

## API Endpoints

### Core Endpoints
- `GET /api/issues` - Get all reported issues
- `POST /api/issues` - Report a new issue
- `GET /api/ngos` - Get all NGOs
- `GET /api/events` - Get all events

### Marketplace Endpoints
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create a new project
- `GET /api/projects/<id>` - Get project details
- `GET /api/sponsors` - Get all sponsors
- `GET /api/logistics-providers` - Get all logistics providers
- `POST /api/projects/<id>/sponsor` - Sponsor a project
- `POST /api/projects/<id>/logistics` - Request logistics support

## Sample Data

The application includes sample data for testing:
- Sample civic issues
- Sample NGOs
- Sample projects
- Sample sponsors
- Sample logistics providers

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License.

## Contact

For questions or support, contact: marketplace@scid-chennai.org
