import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RideService } from '../../services/ride.service';
import { VehicleType } from '../../models';

@Component({
  selector: 'app-add-ride',
  templateUrl: './add-ride.component.html',
  styleUrls: ['./add-ride.component.scss']
})
export class AddRideComponent implements OnInit {
  rideForm!: FormGroup;
  vehicleTypes = Object.values(VehicleType);
  submitted = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private rideService: RideService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  /**
   * Initialize the reactive form with validators
   */
  private initializeForm(): void {
    this.rideForm = this.formBuilder.group({
      employeeId: ['', [
        Validators.required,
        Validators.pattern(/^[A-Za-z0-9]+$/),
        Validators.minLength(3),
        Validators.maxLength(20)
      ]],
      vehicleType: ['', Validators.required],
      vehicleNo: ['', [
        Validators.required,
        Validators.pattern(/^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{4}$/i),
        Validators.minLength(8),
        Validators.maxLength(10)
      ]],
      vacantSeats: ['', [
        Validators.required,
        Validators.min(1),
        Validators.max(10),
        Validators.pattern(/^[0-9]+$/)
      ]],
      time: ['', [
        Validators.required,
        Validators.pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      ]],
      pickupPoint: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100)
      ]],
      destination: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100)
      ]]
    });
  }

  /**
   * Convenience getter for form controls
   */
  get f() {
    return this.rideForm.controls;
  }

  /**
   * Handle form submission
   */
  onSubmit(): void {
    this.submitted = true;
    this.clearMessages();

    // Stop if form is invalid
    if (this.rideForm.invalid) {
      this.errorMessage = 'Please fill all required fields correctly';
      return;
    }

    const formValue = this.rideForm.value;
    const result = this.rideService.addRide({
      employeeId: formValue.employeeId.trim(),
      vehicleType: formValue.vehicleType,
      vehicleNo: formValue.vehicleNo.trim().toUpperCase(),
      vacantSeats: parseInt(formValue.vacantSeats, 10),
      time: formValue.time,
      pickupPoint: formValue.pickupPoint.trim(),
      destination: formValue.destination.trim()
    });

    if (result.success) {
      this.successMessage = result.message;
      this.resetForm();
    } else {
      this.errorMessage = result.message;
    }
  }

  /**
   * Reset the form to initial state
   */
  resetForm(): void {
    this.submitted = false;
    this.rideForm.reset();
  }

  /**
   * Clear success and error messages
   */
  private clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }

  /**
   * Check if a field has error and is touched/submitted
   */
  hasError(fieldName: string): boolean {
    const field = this.rideForm.get(fieldName);
    return !!(field && field.invalid && (field.touched || this.submitted));
  }

  /**
   * Get error message for a specific field
   */
  getErrorMessage(fieldName: string): string {
    const field = this.rideForm.get(fieldName);
    if (!field || !field.errors) {
      return '';
    }

    if (field.errors['required']) {
      return `${this.getFieldLabel(fieldName)} is required`;
    }
    if (field.errors['pattern']) {
      return this.getPatternErrorMessage(fieldName);
    }
    if (field.errors['minlength']) {
      return `${this.getFieldLabel(fieldName)} must be at least ${field.errors['minlength'].requiredLength} characters`;
    }
    if (field.errors['maxlength']) {
      return `${this.getFieldLabel(fieldName)} must not exceed ${field.errors['maxlength'].requiredLength} characters`;
    }
    if (field.errors['min']) {
      return `${this.getFieldLabel(fieldName)} must be at least ${field.errors['min'].min}`;
    }
    if (field.errors['max']) {
      return `${this.getFieldLabel(fieldName)} must not exceed ${field.errors['max'].max}`;
    }

    return 'Invalid value';
  }

  /**
   * Get field label for display
   */
  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      employeeId: 'Employee ID',
      vehicleType: 'Vehicle Type',
      vehicleNo: 'Vehicle Number',
      vacantSeats: 'Vacant Seats',
      time: 'Time',
      pickupPoint: 'Pick-up Point',
      destination: 'Destination'
    };
    return labels[fieldName] || fieldName;
  }

  /**
   * Get pattern-specific error messages
   */
  private getPatternErrorMessage(fieldName: string): string {
    const messages: { [key: string]: string } = {
      employeeId: 'Employee ID must contain only letters and numbers',
      vehicleNo: 'Vehicle Number must be in format: KA01AB1234',
      vacantSeats: 'Vacant Seats must be a number',
      time: 'Time must be in format: HH:MM (e.g., 09:30)'
    };
    return messages[fieldName] || 'Invalid format';
  }
}
