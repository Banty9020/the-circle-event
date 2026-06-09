import os
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
from typing import Dict, Optional
import logging

logger = logging.getLogger(__name__)

class EmailService:
    def __init__(self):
        self.api_key = os.environ.get('SENDGRID_API_KEY')
        self.sender_email = os.environ.get('SENDER_EMAIL', 'noreply@thecircleevent.com')
        self.recipient_email = os.environ.get('BOOKING_RECIPIENT_EMAIL', 'devchauhan2999@gmail.com')
        
    def send_booking_email(self, booking_data: Dict) -> bool:
        """
        Send booking notification email
        
        Args:
            booking_data: Dictionary containing booking information
            
        Returns:
            bool: True if email sent successfully, False otherwise
        """
        if not self.api_key:
            logger.error("SendGrid API key not configured")
            return False
            
        try:
            # Create email content
            subject = "New Booking Request - The Circle Event"
            
            html_content = self._create_booking_email_html(booking_data)
            
            message = Mail(
                from_email=self.sender_email,
                to_emails=self.recipient_email,
                subject=subject,
                html_content=html_content
            )
            
            sg = SendGridAPIClient(self.api_key)
            response = sg.send(message)
            
            if response.status_code == 202:
                logger.info(f"Booking email sent successfully for {booking_data.get('name')}")
                return True
            else:
                logger.error(f"Failed to send email. Status code: {response.status_code}")
                return False
                
        except Exception as e:
            logger.error(f"Error sending booking email: {str(e)}")
            return False
    
    def _create_booking_email_html(self, booking_data: Dict) -> str:
        """Create formatted HTML email content for booking"""
        
        html = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    color: #333;
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                }}
                .header {{
                    background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
                    color: white;
                    padding: 30px;
                    text-align: center;
                    border-radius: 10px 10px 0 0;
                }}
                .header h1 {{
                    margin: 0;
                    font-size: 28px;
                }}
                .content {{
                    background: #f8fafc;
                    padding: 30px;
                    border: 1px solid #e2e8f0;
                }}
                .booking-details {{
                    background: white;
                    padding: 20px;
                    border-radius: 8px;
                    margin: 20px 0;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                }}
                .detail-row {{
                    display: flex;
                    padding: 12px 0;
                    border-bottom: 1px solid #e2e8f0;
                }}
                .detail-row:last-child {{
                    border-bottom: none;
                }}
                .detail-label {{
                    font-weight: bold;
                    color: #475569;
                    width: 180px;
                    flex-shrink: 0;
                }}
                .detail-value {{
                    color: #0f172a;
                    flex: 1;
                }}
                .highlight {{
                    color: #eab308;
                    font-weight: bold;
                }}
                .footer {{
                    text-align: center;
                    padding: 20px;
                    color: #64748b;
                    font-size: 14px;
                    background: #f1f5f9;
                    border-radius: 0 0 10px 10px;
                }}
                .message-box {{
                    background: #fef3c7;
                    border-left: 4px solid #eab308;
                    padding: 15px;
                    margin: 15px 0;
                    border-radius: 4px;
                }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🎉 New Booking Request</h1>
                <p style="margin: 10px 0 0 0;">The Circle Event</p>
            </div>
            
            <div class="content">
                <p>Hello,</p>
                <p>You have received a new booking request with the following details:</p>
                
                <div class="booking-details">
                    <h2 style="color: #0f172a; margin-top: 0;">📋 Booking Information</h2>
                    
                    <div class="detail-row">
                        <div class="detail-label">👤 Client Name:</div>
                        <div class="detail-value"><strong>{booking_data.get('name', 'N/A')}</strong></div>
                    </div>
                    
                    <div class="detail-row">
                        <div class="detail-label">📞 Contact Number:</div>
                        <div class="detail-value">{booking_data.get('phone', 'N/A')}</div>
                    </div>
                    
                    <div class="detail-row">
                        <div class="detail-label">📧 Email Address:</div>
                        <div class="detail-value">{booking_data.get('email', 'N/A')}</div>
                    </div>
                    
                    <div class="detail-row">
                        <div class="detail-label">🎨 Activity Type:</div>
                        <div class="detail-value"><span class="highlight">{booking_data.get('activity', 'N/A')}</span></div>
                    </div>
                    
                    <div class="detail-row">
                        <div class="detail-label">📅 Event Date:</div>
                        <div class="detail-value">{booking_data.get('date', 'N/A')}</div>
                    </div>
                    
                    <div class="detail-row">
                        <div class="detail-label">🕐 Event Time:</div>
                        <div class="detail-value">{booking_data.get('time', 'N/A')}</div>
                    </div>
                    
                    <div class="detail-row">
                        <div class="detail-label">⏱️ Duration:</div>
                        <div class="detail-value">{booking_data.get('duration', 'Not specified')}</div>
                    </div>
                    
                    <div class="detail-row">
                        <div class="detail-label">📍 Address:</div>
                        <div class="detail-value">{booking_data.get('address', 'Not provided')}</div>
                    </div>
                    
                    {f'''
                    <div class="detail-row">
                        <div class="detail-label">🗺️ Location Link:</div>
                        <div class="detail-value">
                            <a href="{booking_data.get('location_link')}" target="_blank" style="color: #3b82f6; text-decoration: underline;">
                                View on Map
                            </a>
                        </div>
                    </div>
                    ''' if booking_data.get('location_link') and booking_data.get('location_link') != 'Not provided' else ''}
                    
                    <div class="detail-row">
                        <div class="detail-label">💰 Price:</div>
                        <div class="detail-value"><strong>{booking_data.get('price', 'N/A')}</strong></div>
                    </div>
                    
                    {f'''
                    <div class="message-box">
                        <strong>📝 Additional Details:</strong><br/>
                        {booking_data.get('message', 'No additional details provided.')}
                    </div>
                    ''' if booking_data.get('message') else ''}
                </div>
                
                <p><strong>⚡ Action Required:</strong> Please contact the client as soon as possible to confirm the booking and discuss further details.</p>
                
                <p style="color: #64748b; font-size: 14px; margin-top: 30px;">
                    This is an automated email notification from your booking system.
                </p>
            </div>
            
            <div class="footer">
                <p><strong>The Circle Event</strong></p>
                <p>Your one-stop destination for event entertainment</p>
                
                <!-- Contact Section -->
                <div style="margin: 25px 0; padding: 20px; background: white; border-radius: 8px; border: 2px solid #eab308;">
                    <p style="color: #0f172a; font-weight: bold; font-size: 16px; margin: 0 0 15px 0;">
                        💬 Need Help? We're Just a Message Away!
                    </p>
                    
                    <div style="display: flex; align-items: center; justify-content: center; margin: 15px 0;">
                        <a href="https://wa.me/919096762483" 
                           style="display: inline-block; background: #25D366; color: white; text-decoration: none; padding: 12px 30px; border-radius: 25px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 6px rgba(37, 211, 102, 0.3);">
                            <span style="font-size: 20px; margin-right: 8px;">📱</span>
                            Chat on WhatsApp
                        </a>
                    </div>
                    
                    <p style="color: #475569; margin: 15px 0 5px 0; font-size: 15px;">
                        <strong style="color: #0f172a;">WhatsApp:</strong> 
                        <a href="https://wa.me/919096762483" style="color: #25D366; text-decoration: none; font-weight: bold;">
                            +91 90967 62483
                        </a>
                    </p>
                    
                    <p style="color: #64748b; font-size: 14px; margin: 10px 0 0 0; line-height: 1.5;">
                        Contact us instantly for booking queries, event details, and support
                    </p>
                </div>
                
                <p style="margin-top: 15px; color: #64748b; font-size: 13px;">
                    📧 Email: contact@thecircleevent.com
                </p>
                
                <p style="margin-top: 20px; font-size: 12px; color: #94a3b8;">
                    © 2025 The Circle Event. All Rights Reserved.
                </p>
            </div>
        </body>
        </html>
        """
        
        return html

    def send_enquiry_email(self, enquiry_data: Dict) -> bool:
        """
        Send enquiry notification email
        """
        if not self.api_key:
            logger.error("SendGrid API key not configured")
            return False
            
        try:
            subject = "New General Enquiry - The Circle Event"
            html_content = self._create_enquiry_email_html(enquiry_data)
            
            message = Mail(
                from_email=self.sender_email,
                to_emails=self.recipient_email,
                subject=subject,
                html_content=html_content
            )
            
            sg = SendGridAPIClient(self.api_key)
            response = sg.send(message)
            
            if response.status_code == 202:
                logger.info(f"Enquiry email sent successfully from {enquiry_data.get('name')}")
                return True
            else:
                logger.error(f"Failed to send enquiry email. Status code: {response.status_code}")
                return False
                
        except Exception as e:
            logger.error(f"Error sending enquiry email: {str(e)}")
            return False

    def _create_enquiry_email_html(self, enquiry_data: Dict) -> str:
        """Create formatted HTML email content for an enquiry"""
        html = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; }}
                .details-box {{ background: white; padding: 20px; border-radius: 8px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }}
                .row {{ display: flex; padding: 12px 0; border-bottom: 1px solid #e2e8f0; }}
                .row:last-child {{ border-bottom: none; }}
                .label {{ font-weight: bold; color: #475569; width: 140px; flex-shrink: 0; }}
                .val {{ color: #0f172a; flex: 1; }}
                .msg-box {{ background: #fef3c7; border-left: 4px solid #eab308; padding: 15px; margin: 15px 0; border-radius: 4px; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1 style="margin: 0; font-size: 28px;">👋 New General Enquiry</h1>
                <p style="margin: 10px 0 0 0;">The Circle Event</p>
            </div>
            
            <div class="content">
                <p>Hello,</p>
                <p>Someone has just submitted an enquiry on your website:</p>
                
                <div class="details-box">
                    <div class="row">
                        <div class="label">👤 Name:</div>
                        <div class="val"><strong>{enquiry_data.get('name', 'N/A')}</strong></div>
                    </div>
                    <div class="row">
                        <div class="label">📞 Phone:</div>
                        <div class="val">{enquiry_data.get('phone', 'N/A')}</div>
                    </div>
                    <div class="row">
                        <div class="label">📧 Email:</div>
                        <div class="val">{enquiry_data.get('email', 'Not provided')}</div>
                    </div>
                    
                    <div class="msg-box">
                        <strong>📝 Message/Enquiry:</strong><br/><br/>
                        {enquiry_data.get('message', 'No message provided.').replace(chr(10), '<br/>')}
                    </div>
                </div>
                
                <p><strong>⚡ Action Required:</strong> Please respond to this inquiry as soon as possible.</p>
            </div>
        </body>
        </html>
        """
        return html

# Create a singleton instance
email_service = EmailService()
