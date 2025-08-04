from flask import Blueprint, request, jsonify
from datetime import datetime
import json
from src.models.user import db
from src.models.customer import Customer, DeliveryPlan

delivery_bp = Blueprint('delivery', __name__)

@delivery_bp.route('/delivery-plans', methods=['GET'])
def get_delivery_plans():
    """Get all delivery plans"""
    try:
        plans = DeliveryPlan.query.order_by(DeliveryPlan.delivery_date.desc()).all()
        
        return jsonify({
            'success': True,
            'data': [plan.to_dict() for plan in plans]
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error fetching delivery plans: {str(e)}'
        }), 500

@delivery_bp.route('/delivery-plans', methods=['POST'])
def create_delivery_plan():
    """Create a new delivery plan"""
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data.get('delivery_date'):
            return jsonify({
                'success': False,
                'message': 'Delivery date is required'
            }), 400
        
        if not data.get('districts') or len(data['districts']) == 0:
            return jsonify({
                'success': False,
                'message': 'At least one district must be selected'
            }), 400
        
        if not data.get('created_by'):
            return jsonify({
                'success': False,
                'message': 'Created by field is required'
            }), 400
        
        # Parse delivery date
        try:
            delivery_date = datetime.strptime(data['delivery_date'], '%Y-%m-%d').date()
        except ValueError:
            return jsonify({
                'success': False,
                'message': 'Delivery date must be in YYYY-MM-DD format'
            }), 400
        
        # Create delivery plan
        delivery_plan = DeliveryPlan(
            delivery_date=delivery_date,
            districts=json.dumps(data['districts']),
            created_by=data['created_by']
        )
        
        db.session.add(delivery_plan)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': delivery_plan.to_dict(),
            'message': 'Delivery plan created successfully'
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error creating delivery plan: {str(e)}'
        }), 500

@delivery_bp.route('/delivery-plans/<int:plan_id>', methods=['GET'])
def get_delivery_plan(plan_id):
    """Get a specific delivery plan by ID"""
    try:
        plan = DeliveryPlan.query.get_or_404(plan_id)
        return jsonify({
            'success': True,
            'data': plan.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error fetching delivery plan: {str(e)}'
        }), 500

@delivery_bp.route('/delivery-plans/<int:plan_id>', methods=['PUT'])
def update_delivery_plan(plan_id):
    """Update a delivery plan"""
    try:
        plan = DeliveryPlan.query.get_or_404(plan_id)
        data = request.get_json()
        
        # Update fields if provided
        if 'delivery_date' in data:
            try:
                plan.delivery_date = datetime.strptime(data['delivery_date'], '%Y-%m-%d').date()
            except ValueError:
                return jsonify({
                    'success': False,
                    'message': 'Delivery date must be in YYYY-MM-DD format'
                }), 400
        
        if 'districts' in data:
            if not data['districts'] or len(data['districts']) == 0:
                return jsonify({
                    'success': False,
                    'message': 'At least one district must be selected'
                }), 400
            plan.districts = json.dumps(data['districts'])
        
        plan.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': plan.to_dict(),
            'message': 'Delivery plan updated successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error updating delivery plan: {str(e)}'
        }), 500

@delivery_bp.route('/delivery-plans/<int:plan_id>', methods=['DELETE'])
def delete_delivery_plan(plan_id):
    """Delete a delivery plan"""
    try:
        plan = DeliveryPlan.query.get_or_404(plan_id)
        db.session.delete(plan)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Delivery plan deleted successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error deleting delivery plan: {str(e)}'
        }), 500

@delivery_bp.route('/delivery-plans/<int:plan_id>/customers', methods=['GET'])
def get_delivery_plan_customers(plan_id):
    """Get customers for a specific delivery plan based on selected districts"""
    try:
        plan = DeliveryPlan.query.get_or_404(plan_id)
        districts = json.loads(plan.districts)
        
        # Get query parameters for additional filtering
        search = request.args.get('search', '').strip()
        
        # Build query for customers in selected districts
        query = Customer.query.filter(Customer.district.in_(districts))
        
        # Apply search filter if provided
        if search:
            query = query.filter(
                db.or_(
                    Customer.customer_name.ilike(f'%{search}%'),
                    Customer.mobile_number.ilike(f'%{search}%')
                )
            )
        
        # Order by district, then by name
        customers = query.order_by(Customer.district, Customer.customer_name).all()
        
        # Group customers by district
        customers_by_district = {}
        for customer in customers:
            district = customer.district
            if district not in customers_by_district:
                customers_by_district[district] = []
            customers_by_district[district].append(customer.to_dict())
        
        return jsonify({
            'success': True,
            'data': {
                'delivery_plan': plan.to_dict(),
                'customers_by_district': customers_by_district,
                'total_customers': len(customers)
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error fetching delivery plan customers: {str(e)}'
        }), 500

@delivery_bp.route('/delivery/filter-customers', methods=['POST'])
def filter_customers_by_districts():
    """Filter customers by selected districts for delivery planning"""
    try:
        data = request.get_json()
        
        if not data.get('districts') or len(data['districts']) == 0:
            return jsonify({
                'success': False,
                'message': 'At least one district must be selected'
            }), 400
        
        districts = data['districts']
        search = data.get('search', '').strip()
        
        # Build query
        query = Customer.query.filter(Customer.district.in_(districts))
        
        # Apply search filter if provided
        if search:
            query = query.filter(
                db.or_(
                    Customer.customer_name.ilike(f'%{search}%'),
                    Customer.mobile_number.ilike(f'%{search}%')
                )
            )
        
        # Order by district, then by name
        customers = query.order_by(Customer.district, Customer.customer_name).all()
        
        # Group customers by district
        customers_by_district = {}
        for customer in customers:
            district = customer.district
            if district not in customers_by_district:
                customers_by_district[district] = []
            customers_by_district[district].append(customer.to_dict())
        
        return jsonify({
            'success': True,
            'data': {
                'customers_by_district': customers_by_district,
                'total_customers': len(customers),
                'selected_districts': districts
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error filtering customers: {str(e)}'
        }), 500

