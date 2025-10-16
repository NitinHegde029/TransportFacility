import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { RideService } from '../../services/ride.service';
import { Ride, VehicleType } from '../../models';

@Component({
  selector: 'app-available-rides',
  templateUrl: './available-rides.component.html',
  styleUrls: ['./available-rides.component.scss']
})
export class AvailableRidesComponent implements OnInit, OnDestroy {
  availableRides: Ride[] = [];
  filteredRides: Ride[] = [];
  filterForm!: FormGroup;
  vehicleTypes = Object.values(VehicleType);
  currentTime = '';
  bookingEmployeeId = '';
  selectedRide: Ride | null = null;
  showBookingModal = false;
  successMessage = '';
  errorMessage = '';
  private destroy$ = new Subject<void>();

  constructor(
    private formBuilder: FormBuilder,
    private rideService: RideService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.setCurrentTime();
    this.subscribeToRides();
    this.loadAvailableRides();
    this.setupFilterListeners();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Initialize filter form
   */
  private initializeForm(): void {
    this.filterForm = this.formBuilder.group({
      searchTime: [this.getCurrentTimeString()],
      vehicleType: ['']
    });
  }

  /**
   * Set current time for display
   */
  private setCurrentTime(): void {
    this.currentTime = this.getCurrentTimeString();
    this.filterForm.patchValue({ searchTime: this.currentTime });
  }

  /**
   * Subscribe to ride updates
   */
  private subscribeToRides(): void {
    this.rideService.rides$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.loadAvailableRides();
      });
  }

  /**
   * Load available rides based on current filters
   */
  loadAvailableRides(): void {
    const searchTime = this.filterForm.get('searchTime')?.value || this.currentTime;
    const vehicleType = this.filterForm.get('vehicleType')?.value || undefined;

    this.availableRides = this.rideService.getAvailableRides(searchTime, vehicleType);
    this.filteredRides = [...this.availableRides];
  }

  /**
   * Setup filter change listeners
   */
  private setupFilterListeners(): void {
    this.filterForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.loadAvailableRides();
      });
  }

  /**
   * Open booking modal for a ride
   */
  openBookingModal(ride: Ride): void {
    this.selectedRide = ride;
    this.showBookingModal = true;
    this.bookingEmployeeId = '';
    this.clearMessages();
  }

  /**
   * Close booking modal
   */
  closeBookingModal(): void {
    this.showBookingModal = false;
    this.selectedRide = null;
    this.bookingEmployeeId = '';
    this.clearMessages();
  }

  /**
   * Book the selected ride
   */
  bookRide(): void {
    if (!this.selectedRide || !this.bookingEmployeeId.trim()) {
      this.errorMessage = 'Please enter your Employee ID';
      return;
    }

    const result = this.rideService.bookRide(
      this.selectedRide.id,
      this.bookingEmployeeId.trim()
    );

    if (result.success) {
      this.successMessage = result.message;
      setTimeout(() => {
        this.closeBookingModal();
        this.loadAvailableRides();
      }, 1500);
    } else {
      this.errorMessage = result.message;
    }
  }

  /**
   * Reset filters to default
   */
  resetFilters(): void {
    this.setCurrentTime();
    this.filterForm.patchValue({
      vehicleType: ''
    });
    this.loadAvailableRides();
  }

  /**
   * Clear success and error messages
   */
  private clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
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
   * Format time for display (e.g., 09:00 AM)
   */
  formatTime(time: string): string {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  }

  /**
   * Get vehicle icon based on type
   */
  getVehicleIcon(vehicleType: VehicleType): string {
    return vehicleType === VehicleType.CAR ? '🚗' : '🏍️';
  }

  /**
   * Check if there are any available rides
   */
  get hasAvailableRides(): boolean {
    return this.filteredRides.length > 0;
  }

  /**
   * Get filter summary text
   */
  get filterSummary(): string {
    const vehicleType = this.filterForm.get('vehicleType')?.value;
    const searchTime = this.filterForm.get('searchTime')?.value;
    
    let summary = `Showing rides around ${this.formatTime(searchTime)}`;
    if (vehicleType) {
      summary += ` (${vehicleType} only)`;
    }
    return summary;
  }
}
