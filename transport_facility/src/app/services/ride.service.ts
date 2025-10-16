import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Ride, VehicleType } from '../models';

@Injectable({
  providedIn: 'root'
})
export class RideService {
  private readonly TIME_BUFFER_MINUTES = 60;
  private rides: Ride[] = [];
  private ridesSubject = new BehaviorSubject<Ride[]>([]);
  public rides$: Observable<Ride[]> = this.ridesSubject.asObservable();

  constructor() {
    this.loadRidesFromStorage();
  }

  /**
   * Add a new ride with validation
   */
  addRide(ride: Omit<Ride, 'id' | 'bookedBy' | 'createdAt'>): { success: boolean; message: string; rideId?: string } {
    // Validate employee ID uniqueness for today
    if (this.hasEmployeeAddedRideToday(ride.employeeId)) {
      return { success: false, message: 'You have already added a ride today' };
    }

    // Validate time is for today
    if (!this.isTimeForToday(ride.time)) {
      return { success: false, message: 'Ride time must be for today only' };
    }

    const newRide: Ride = {
      ...ride,
      id: this.generateId(),
      bookedBy: [],
      createdAt: new Date()
    };

    this.rides.push(newRide);
    this.saveRidesToStorage();
    this.ridesSubject.next(this.rides);

    return { success: true, message: 'Ride added successfully', rideId: newRide.id };
  }

  /**
   * Book a ride with comprehensive validation
   */
  bookRide(rideId: string, employeeId: string): { success: boolean; message: string } {
    const ride = this.rides.find(r => r.id === rideId);

    if (!ride) {
      return { success: false, message: 'Ride not found' };
    }

    // Validate: Employee cannot book their own ride
    if (ride.employeeId === employeeId) {
      return { success: false, message: 'You cannot book your own ride' };
    }

    // Validate: Employee hasn't already booked this ride
    if (ride.bookedBy.includes(employeeId)) {
      return { success: false, message: 'You have already booked this ride' };
    }

    // Validate: Vacant seats available
    if (ride.vacantSeats <= 0) {
      return { success: false, message: 'No vacant seats available' };
    }

    // Book the ride
    ride.bookedBy.push(employeeId);
    ride.vacantSeats--;

    this.saveRidesToStorage();
    this.ridesSubject.next(this.rides);

    return { success: true, message: 'Ride booked successfully' };
  }

  /**
   * Get available rides with time matching (+/- 60 minutes buffer)
   */
  getAvailableRides(currentTime?: string, vehicleTypeFilter?: VehicleType): Ride[] {
    const now = currentTime || this.getCurrentTimeString();
    
    return this.rides.filter(ride => {
      // Filter out rides with no vacant seats
      if (ride.vacantSeats <= 0) {
        return false;
      }

      // Time matching with buffer
      if (!this.isWithinTimeBuffer(ride.time, now)) {
        return false;
      }

      // Vehicle type filter
      if (vehicleTypeFilter && ride.vehicleType !== vehicleTypeFilter) {
        return false;
      }

      return true;
    });
  }

  /**
   * Get rides created by a specific employee
   */
  getRidesByEmployee(employeeId: string): Ride[] {
    return this.rides.filter(ride => ride.employeeId === employeeId);
  }

  /**
   * Get rides booked by a specific employee
   */
  getRidesBookedByEmployee(employeeId: string): Ride[] {
    return this.rides.filter(ride => ride.bookedBy.includes(employeeId));
  }

  /**
   * Check if time is within +/- 60 minutes buffer
   */
  private isWithinTimeBuffer(rideTime: string, currentTime: string): boolean {
    const rideMinutes = this.timeToMinutes(rideTime);
    const currentMinutes = this.timeToMinutes(currentTime);
    const difference = Math.abs(rideMinutes - currentMinutes);
    
    return difference <= this.TIME_BUFFER_MINUTES;
  }

  /**
   * Convert time string (HH:MM) to minutes
   */
  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  /**
   * Check if employee has already added a ride today
   */
  private hasEmployeeAddedRideToday(employeeId: string): boolean {
    const today = new Date().toDateString();
    return this.rides.some(ride => 
      ride.employeeId === employeeId && 
      new Date(ride.createdAt).toDateString() === today
    );
  }

  /**
   * Validate if time is for today (basic validation)
   */
  private isTimeForToday(time: string): boolean {
    // Since we're only accepting time (HH:MM), we assume it's for today
    // Additional validation can be added if date is also captured
    return !!(time && time.length > 0);
  }

  /**
   * Get current time in HH:MM format
   */
  private getCurrentTimeString(): string {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `ride_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Load rides from localStorage
   */
  private loadRidesFromStorage(): void {
    const storedRides = localStorage.getItem('transport_rides');
    if (storedRides) {
      try {
        this.rides = JSON.parse(storedRides);
        // Filter only today's rides
        this.rides = this.filterTodaysRides(this.rides);
        this.ridesSubject.next(this.rides);
      } catch (error) {
        console.error('Error loading rides from storage:', error);
        this.rides = [];
      }
    }
  }

  /**
   * Save rides to localStorage
   */
  private saveRidesToStorage(): void {
    try {
      localStorage.setItem('transport_rides', JSON.stringify(this.rides));
    } catch (error) {
      console.error('Error saving rides to storage:', error);
    }
  }

  /**
   * Filter rides to only include today's rides
   */
  private filterTodaysRides(rides: Ride[]): Ride[] {
    const today = new Date().toDateString();
    return rides.filter(ride => 
      new Date(ride.createdAt).toDateString() === today
    );
  }

  /**
   * Clear all rides (useful for testing)
   */
  clearAllRides(): void {
    this.rides = [];
    this.saveRidesToStorage();
    this.ridesSubject.next(this.rides);
  }

  /**
   * Get all rides (for admin/testing purposes)
   */
  getAllRides(): Ride[] {
    return [...this.rides];
  }
}
