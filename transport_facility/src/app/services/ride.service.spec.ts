import { TestBed } from '@angular/core/testing';
import { RideService } from './ride.service';
import { VehicleType } from '../models';

describe('RideService', () => {
  let service: RideService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RideService);
    // Clear localStorage before each test
    localStorage.clear();
    service.clearAllRides();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('addRide', () => {
    it('should add a new ride successfully', () => {
      const result = service.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA01AB1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Koramangala',
        destination: 'Whitefield'
      });

      expect(result.success).toBe(true);
      expect(result.message).toBe('Ride added successfully');
      expect(result.rideId).toBeDefined();
      expect(service.getAllRides().length).toBe(1);
    });

    it('should prevent employee from adding multiple rides on same day', () => {
      service.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA01AB1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Koramangala',
        destination: 'Whitefield'
      });

      const result = service.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.BIKE,
        vehicleNo: 'KA02CD5678',
        vacantSeats: 1,
        time: '10:00',
        pickupPoint: 'Indiranagar',
        destination: 'MG Road'
      });

      expect(result.success).toBe(false);
      expect(result.message).toBe('You have already added a ride today');
      expect(service.getAllRides().length).toBe(1);
    });

    it('should create ride with correct initial values', () => {
      const result = service.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA01AB1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Koramangala',
        destination: 'Whitefield'
      });

      const rides = service.getAllRides();
      expect(rides[0].bookedBy).toEqual([]);
      expect(rides[0].id).toBeDefined();
      expect(rides[0].createdAt).toBeDefined();
    });
  });

  describe('bookRide', () => {
    let rideId: string;

    beforeEach(() => {
      const result = service.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA01AB1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Koramangala',
        destination: 'Whitefield'
      });
      rideId = result.rideId!;
    });

    it('should book a ride successfully', () => {
      const result = service.bookRide(rideId, 'EMP002');

      expect(result.success).toBe(true);
      expect(result.message).toBe('Ride booked successfully');

      const rides = service.getAllRides();
      expect(rides[0].vacantSeats).toBe(2);
      expect(rides[0].bookedBy).toContain('EMP002');
    });

    it('should prevent employee from booking their own ride', () => {
      const result = service.bookRide(rideId, 'EMP001');

      expect(result.success).toBe(false);
      expect(result.message).toBe('You cannot book your own ride');
    });

    it('should prevent employee from booking same ride twice', () => {
      service.bookRide(rideId, 'EMP002');
      const result = service.bookRide(rideId, 'EMP002');

      expect(result.success).toBe(false);
      expect(result.message).toBe('You have already booked this ride');
    });

    it('should prevent booking when no vacant seats', () => {
      service.bookRide(rideId, 'EMP002');
      service.bookRide(rideId, 'EMP003');
      service.bookRide(rideId, 'EMP004');
      
      const result = service.bookRide(rideId, 'EMP005');

      expect(result.success).toBe(false);
      expect(result.message).toBe('No vacant seats available');
    });

    it('should return error for non-existent ride', () => {
      const result = service.bookRide('invalid_id', 'EMP002');

      expect(result.success).toBe(false);
      expect(result.message).toBe('Ride not found');
    });

    it('should decrement vacant seats correctly', () => {
      service.bookRide(rideId, 'EMP002');
      service.bookRide(rideId, 'EMP003');

      const rides = service.getAllRides();
      expect(rides[0].vacantSeats).toBe(1);
      expect(rides[0].bookedBy.length).toBe(2);
    });
  });

  describe('getAvailableRides', () => {
    beforeEach(() => {
      service.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA01AB1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Koramangala',
        destination: 'Whitefield'
      });

      service.addRide({
        employeeId: 'EMP002',
        vehicleType: VehicleType.BIKE,
        vehicleNo: 'KA02CD5678',
        vacantSeats: 1,
        time: '09:30',
        pickupPoint: 'Indiranagar',
        destination: 'MG Road'
      });

      service.addRide({
        employeeId: 'EMP003',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA03EF9012',
        vacantSeats: 2,
        time: '14:00',
        pickupPoint: 'BTM',
        destination: 'Electronic City'
      });
    });

    it('should return rides within time buffer', () => {
      const availableRides = service.getAvailableRides('09:15');

      expect(availableRides.length).toBe(2);
      expect(availableRides.some(r => r.time === '09:00')).toBe(true);
      expect(availableRides.some(r => r.time === '09:30')).toBe(true);
    });

    it('should filter by vehicle type', () => {
      const availableRides = service.getAvailableRides('09:15', VehicleType.CAR);

      expect(availableRides.length).toBe(1);
      expect(availableRides[0].vehicleType).toBe(VehicleType.CAR);
    });

    it('should exclude rides outside time buffer', () => {
      const availableRides = service.getAvailableRides('09:00');

      expect(availableRides.some(r => r.time === '14:00')).toBe(false);
    });

    it('should exclude rides with no vacant seats', () => {
      const rides = service.getAllRides();
      const rideId = rides[0].id;
      
      // Book all seats
      service.bookRide(rideId, 'EMP004');
      service.bookRide(rideId, 'EMP005');
      service.bookRide(rideId, 'EMP006');

      const availableRides = service.getAvailableRides('09:00');

      expect(availableRides.some(r => r.id === rideId)).toBe(false);
    });

    it('should handle edge case at exact 60 minute boundary', () => {
      const availableRides = service.getAvailableRides('10:00');

      expect(availableRides.some(r => r.time === '09:00')).toBe(true);
    });
  });

  describe('getRidesByEmployee', () => {
    it('should return rides created by specific employee', () => {
      service.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA01AB1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Koramangala',
        destination: 'Whitefield'
      });

      const rides = service.getRidesByEmployee('EMP001');

      expect(rides.length).toBe(1);
      expect(rides[0].employeeId).toBe('EMP001');
    });

    it('should return empty array for employee with no rides', () => {
      const rides = service.getRidesByEmployee('EMP999');

      expect(rides.length).toBe(0);
    });
  });

  describe('getRidesBookedByEmployee', () => {
    it('should return rides booked by specific employee', () => {
      const result = service.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA01AB1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Koramangala',
        destination: 'Whitefield'
      });

      service.bookRide(result.rideId!, 'EMP002');

      const bookedRides = service.getRidesBookedByEmployee('EMP002');

      expect(bookedRides.length).toBe(1);
      expect(bookedRides[0].bookedBy).toContain('EMP002');
    });
  });

  describe('localStorage persistence', () => {
    it('should persist rides to localStorage', () => {
      service.addRide({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA01AB1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Koramangala',
        destination: 'Whitefield'
      });

      const stored = localStorage.getItem('transport_rides');
      expect(stored).toBeTruthy();

      const rides = JSON.parse(stored!);
      expect(rides.length).toBe(1);
    });

    it('should load rides from localStorage on initialization', () => {
      const testRide = {
        id: 'test_123',
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA01AB1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Koramangala',
        destination: 'Whitefield',
        bookedBy: [],
        createdAt: new Date()
      };

      localStorage.setItem('transport_rides', JSON.stringify([testRide]));

      const newService = new RideService();
      expect(newService.getAllRides().length).toBe(1);
    });
  });
});
