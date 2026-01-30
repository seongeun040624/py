import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import random

app = Flask(__name__, static_folder='dist', static_url_path='')
CORS(app)

app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# =====================
# Models
# =====================

class Region(db.Model):
    __tablename__ = 'regions'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    slug = db.Column(db.String(100), unique=True, nullable=False)
    description = db.Column(db.Text)
    image_url = db.Column(db.String(500), nullable=False)
    hotels = db.relationship('Hotel', backref='region', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'slug': self.slug,
            'description': self.description,
            'imageUrl': self.image_url
        }

class Hotel(db.Model):
    __tablename__ = 'hotels'
    id = db.Column(db.Integer, primary_key=True)
    region_id = db.Column(db.Integer, db.ForeignKey('regions.id'), nullable=False)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    address = db.Column(db.String(300), nullable=False)
    rating = db.Column(db.String(10))
    main_image_url = db.Column(db.String(500), nullable=False)
    images = db.Column(db.ARRAY(db.String))
    amenities = db.Column(db.ARRAY(db.String))
    stars = db.Column(db.Integer, default=4)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    prices = db.relationship('PriceSource', backref='hotel', lazy=True)

    def to_dict(self, include_prices=True, include_region=False):
        data = {
            'id': self.id,
            'regionId': self.region_id,
            'name': self.name,
            'description': self.description,
            'address': self.address,
            'rating': self.rating,
            'mainImageUrl': self.main_image_url,
            'images': self.images or [],
            'amenities': self.amenities or [],
            'stars': self.stars,
            'createdAt': self.created_at.isoformat() if self.created_at else None
        }
        if include_prices:
            data['prices'] = [p.to_dict() for p in self.prices]
        if include_region and self.region:
            data['region'] = self.region.to_dict()
        return data

class PriceSource(db.Model):
    __tablename__ = 'price_sources'
    id = db.Column(db.Integer, primary_key=True)
    hotel_id = db.Column(db.Integer, db.ForeignKey('hotels.id'), nullable=False)
    source_name = db.Column(db.String(100), nullable=False)
    price = db.Column(db.Integer, nullable=False)
    currency = db.Column(db.String(10), default='KRW')
    url = db.Column(db.String(500))
    last_updated = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'hotelId': self.hotel_id,
            'sourceName': self.source_name,
            'price': self.price,
            'currency': self.currency,
            'url': self.url,
            'lastUpdated': self.last_updated.isoformat() if self.last_updated else None
        }

class Reservation(db.Model):
    __tablename__ = 'reservations'
    id = db.Column(db.Integer, primary_key=True)
    hotel_id = db.Column(db.Integer, db.ForeignKey('hotels.id'), nullable=False)
    guest_name = db.Column(db.String(100), nullable=False)
    guest_email = db.Column(db.String(200), nullable=False)
    check_in = db.Column(db.Date, nullable=False)
    check_out = db.Column(db.Date, nullable=False)
    guests = db.Column(db.Integer, default=1)
    total_price = db.Column(db.Integer, nullable=False)
    source_name = db.Column(db.String(100))
    status = db.Column(db.String(50), default='confirmed')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    hotel = db.relationship('Hotel', backref='reservations')

    def to_dict(self):
        return {
            'id': self.id,
            'hotelId': self.hotel_id,
            'guestName': self.guest_name,
            'guestEmail': self.guest_email,
            'checkIn': self.check_in.isoformat() if self.check_in else None,
            'checkOut': self.check_out.isoformat() if self.check_out else None,
            'guests': self.guests,
            'totalPrice': self.total_price,
            'sourceName': self.source_name,
            'status': self.status,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
            'hotel': self.hotel.to_dict(include_prices=False) if self.hotel else None
        }

# Scraper status (in-memory for simplicity)
scraper_status = {
    'isRunning': False,
    'lastRun': None,
    'itemsScraped': 0,
    'status': 'idle'
}

# =====================
# API Routes
# =====================

@app.route('/api/regions', methods=['GET'])
def get_regions():
    regions = Region.query.all()
    return jsonify([r.to_dict() for r in regions])

@app.route('/api/regions/<slug>', methods=['GET'])
def get_region(slug):
    region = Region.query.filter_by(slug=slug).first()
    if not region:
        return jsonify({'message': 'Region not found'}), 404
    data = region.to_dict()
    data['hotels'] = [h.to_dict() for h in region.hotels]
    return jsonify(data)

@app.route('/api/hotels', methods=['GET'])
def get_hotels():
    region_id = request.args.get('regionId', type=int)
    search = request.args.get('search', '')
    
    query = Hotel.query
    if region_id:
        query = query.filter_by(region_id=region_id)
    if search:
        query = query.filter(Hotel.name.ilike(f'%{search}%'))
    
    hotels = query.all()
    return jsonify([h.to_dict() for h in hotels])

@app.route('/api/hotels/<int:id>', methods=['GET'])
def get_hotel(id):
    hotel = Hotel.query.get(id)
    if not hotel:
        return jsonify({'message': 'Hotel not found'}), 404
    return jsonify(hotel.to_dict(include_region=True))

@app.route('/api/hotels/compare', methods=['GET'])
def compare_hotels():
    ids_str = request.args.get('ids', '')
    if not ids_str:
        return jsonify([])
    
    ids = [int(x) for x in ids_str.split(',') if x.isdigit()]
    hotels = Hotel.query.filter(Hotel.id.in_(ids)).all()
    return jsonify([h.to_dict() for h in hotels])

@app.route('/api/reservations', methods=['GET'])
def get_reservations():
    reservations = Reservation.query.order_by(Reservation.created_at.desc()).all()
    return jsonify([r.to_dict() for r in reservations])

@app.route('/api/reservations', methods=['POST'])
def create_reservation():
    data = request.get_json()
    
    reservation = Reservation(
        hotel_id=data['hotelId'],
        guest_name=data['guestName'],
        guest_email=data['guestEmail'],
        check_in=datetime.strptime(data['checkIn'], '%Y-%m-%d').date(),
        check_out=datetime.strptime(data['checkOut'], '%Y-%m-%d').date(),
        guests=data.get('guests', 1),
        total_price=data['totalPrice'],
        source_name=data.get('sourceName'),
        status='confirmed'
    )
    
    db.session.add(reservation)
    db.session.commit()
    
    return jsonify(reservation.to_dict()), 201

@app.route('/api/reservations/<int:id>', methods=['DELETE'])
def cancel_reservation(id):
    reservation = Reservation.query.get(id)
    if not reservation:
        return jsonify({'message': 'Reservation not found'}), 404
    
    reservation.status = 'cancelled'
    db.session.commit()
    
    return jsonify(reservation.to_dict())

@app.route('/api/scraper/status', methods=['GET'])
def get_scraper_status():
    return jsonify(scraper_status)

@app.route('/api/scraper/trigger', methods=['POST'])
def trigger_scraper():
    global scraper_status
    if scraper_status['isRunning']:
        return jsonify({'message': 'Scraper is already running'}), 400
    
    run_mock_scraper()
    return jsonify({'message': 'Scraper started'})

def run_mock_scraper():
    global scraper_status
    scraper_status['isRunning'] = True
    scraper_status['status'] = 'running'
    scraper_status['itemsScraped'] = 0
    
    hotels = Hotel.query.all()
    sources = ['Agoda', 'Booking.com', 'Expedia', 'Hotels.com', 'Direct']
    
    for hotel in hotels:
        PriceSource.query.filter_by(hotel_id=hotel.id).delete()
        
        base_price = random.randint(100000, 400000)
        for source in sources:
            variation = random.randint(-20000, 30000)
            price = PriceSource(
                hotel_id=hotel.id,
                source_name=source,
                price=base_price + variation,
                currency='KRW'
            )
            db.session.add(price)
        
        scraper_status['itemsScraped'] += 1
    
    db.session.commit()
    scraper_status['isRunning'] = False
    scraper_status['status'] = 'completed'
    scraper_status['lastRun'] = datetime.utcnow().isoformat()

# =====================
# Seed Data
# =====================

def seed_database():
    if Region.query.count() > 0:
        return
    
    seoul = Region(
        name='Seoul',
        slug='seoul',
        description='The vibrant capital of South Korea, blending modern skyscrapers with traditional palaces.',
        image_url='https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&q=80&w=1600'
    )
    busan = Region(
        name='Busan',
        slug='busan',
        description="South Korea's large port city, known for its beaches, mountains and temples.",
        image_url='https://images.unsplash.com/photo-1627916843338-348df08404a3?auto=format&fit=crop&q=80&w=1600'
    )
    jeju = Region(
        name='Jeju Island',
        slug='jeju',
        description='A volcanic island offering dramatic landscape of craters, lava tubes, and beaches.',
        image_url='https://images.unsplash.com/photo-1548115184-bc6544d06a58?auto=format&fit=crop&q=80&w=1600'
    )
    gangwon = Region(
        name='Gangwon',
        slug='gangwon',
        description='Beautiful mountain region home to ski resorts and natural beauty.',
        image_url='https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&q=80&w=1600'
    )
    
    db.session.add_all([seoul, busan, jeju, gangwon])
    db.session.commit()
    
    hotels_data = [
        {'region': seoul, 'name': 'Grand Seoul Luxury', 'desc': 'Experience world-class service in the heart of Gangnam.', 'addr': '123 Gangnam-daero, Seoul', 'rating': '4.8', 'stars': 5, 'img': 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=800', 'amenities': ['Free WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant']},
        {'region': seoul, 'name': 'Han River View Hotel', 'desc': 'Breathtaking views of the Han River from every room.', 'addr': '45 Yeouido-dong, Seoul', 'rating': '4.5', 'stars': 4, 'img': 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&q=80&w=800', 'amenities': ['River View', 'Restaurant', 'Bar', 'Gym']},
        {'region': seoul, 'name': 'Myeongdong Central', 'desc': 'Perfect location for shopping and entertainment.', 'addr': '88 Myeongdong-gil, Seoul', 'rating': '4.3', 'stars': 4, 'img': 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&q=80&w=800', 'amenities': ['Free WiFi', 'Restaurant', 'Concierge']},
        {'region': busan, 'name': 'Busan Beach Resort', 'desc': 'Steps away from Haeundae Beach.', 'addr': '202 Haeundae-ro, Busan', 'rating': '4.7', 'stars': 5, 'img': 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=800', 'amenities': ['Beach Access', 'Pool', 'Kids Club', 'Spa']},
        {'region': busan, 'name': 'Gwangan Ocean View', 'desc': 'Watch the famous Gwangan Bridge light up at night.', 'addr': '55 Gwangalli-ro, Busan', 'rating': '4.4', 'stars': 4, 'img': 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&q=80&w=800', 'amenities': ['Ocean View', 'Restaurant', 'Bar']},
        {'region': jeju, 'name': 'Jeju Volcanic Hideaway', 'desc': 'Peaceful retreat surrounded by nature.', 'addr': '55 Hallasan-ro, Jeju', 'rating': '4.9', 'stars': 5, 'img': 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&q=80&w=800', 'amenities': ['Hiking Trails', 'Organic Food', 'Meditation Room', 'Spa']},
        {'region': jeju, 'name': 'Seogwipo Seaside', 'desc': 'Beautiful coastal resort with stunning ocean views.', 'addr': '123 Seogwipo-ro, Jeju', 'rating': '4.6', 'stars': 4, 'img': 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&q=80&w=800', 'amenities': ['Beach Access', 'Pool', 'Restaurant']},
        {'region': gangwon, 'name': 'Pyeongchang Ski Resort', 'desc': 'Premier ski destination with luxury accommodation.', 'addr': '789 Olympic-ro, Pyeongchang', 'rating': '4.5', 'stars': 5, 'img': 'https://images.unsplash.com/photo-1506059612708-99d6c258160e?auto=format&fit=crop&q=80&w=800', 'amenities': ['Ski Access', 'Spa', 'Restaurant', 'Gym']},
    ]
    
    for h in hotels_data:
        hotel = Hotel(
            region_id=h['region'].id,
            name=h['name'],
            description=h['desc'],
            address=h['addr'],
            rating=h['rating'],
            main_image_url=h['img'],
            amenities=h['amenities'],
            stars=h['stars']
        )
        db.session.add(hotel)
    
    db.session.commit()
    run_mock_scraper()

# =====================
# Static Files (Production)
# =====================

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    if path and os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    return send_from_directory(app.static_folder, 'index.html')

# =====================
# Initialize
# =====================

with app.app_context():
    db.create_all()
    seed_database()

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
