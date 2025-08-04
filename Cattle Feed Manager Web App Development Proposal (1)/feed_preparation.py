from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from src.models.user import db

class FeedPreparation(db.Model):
    __tablename__ = 'feed_preparations'
    
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, nullable=False, default=datetime.utcnow().date())
    target_cost_per_sack = db.Column(db.Float, nullable=False)
    total_weight = db.Column(db.Float, nullable=False, default=0.0)
    total_cost = db.Column(db.Float, nullable=False, default=0.0)
    cost_per_sack = db.Column(db.Float, nullable=False, default=0.0)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationship with ingredients
    ingredients = db.relationship('FeedIngredient', backref='feed_preparation', lazy=True, cascade='all, delete-orphan')
    
    def __repr__(self):
        return f'<FeedPreparation {self.date}>'
    
    def to_dict(self):
        return {
            'id': self.id,
            'date': self.date.isoformat(),
            'target_cost_per_sack': self.target_cost_per_sack,
            'total_weight': self.total_weight,
            'total_cost': self.total_cost,
            'cost_per_sack': self.cost_per_sack,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
            'ingredients': [ingredient.to_dict() for ingredient in self.ingredients]
        }

class FeedIngredient(db.Model):
    __tablename__ = 'feed_ingredients'
    
    id = db.Column(db.Integer, primary_key=True)
    feed_preparation_id = db.Column(db.Integer, db.ForeignKey('feed_preparations.id'), nullable=False)
    ingredient_name = db.Column(db.String(100), nullable=False)
    quantity_kg = db.Column(db.Float, nullable=False)
    price_per_kg = db.Column(db.Float, nullable=False)
    total_cost = db.Column(db.Float, nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    
    def __repr__(self):
        return f'<FeedIngredient {self.ingredient_name}>'
    
    def to_dict(self):
        return {
            'id': self.id,
            'feed_preparation_id': self.feed_preparation_id,
            'ingredient_name': self.ingredient_name,
            'quantity_kg': self.quantity_kg,
            'price_per_kg': self.price_per_kg,
            'total_cost': self.total_cost,
            'created_at': self.created_at.isoformat()
        }

