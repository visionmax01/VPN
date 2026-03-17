#!/bin/bash
# WireGuard setup script for Linux (Ubuntu/Debian)
# Run as root: sudo ./setup-wireguard.sh

set -e

echo "=== WireGuard VPN Server Setup ==="

# Install WireGuard
if command -v wg &> /dev/null; then
    echo "WireGuard already installed"
else
    echo "Installing WireGuard..."
    apt-get update
    apt-get install -y wireguard
fi

# Generate server keys if not present
WG_DIR="/etc/wireguard"
mkdir -p "$WG_DIR"

if [ ! -f "$WG_DIR/server_private.key" ]; then
    echo "Generating server keys..."
    wg genkey | tee "$WG_DIR/server_private.key" | wg pubkey > "$WG_DIR/server_public.key"
    chmod 600 "$WG_DIR/server_private.key"
fi

SERVER_PRIVATE=$(cat "$WG_DIR/server_private.key")
SERVER_PUBLIC=$(cat "$WG_DIR/server_public.key")

# Get primary interface for PostUp/PostDown
PRIMARY_IF=$(ip route | grep default | awk '{print $5}' | head -1)
[ -z "$PRIMARY_IF" ] && PRIMARY_IF="eth0"

# Create wg0 config
cat > "$WG_DIR/wg0.conf" << EOF
[Interface]
Address = 10.0.0.1/24
ListenPort = 51820
PrivateKey = $SERVER_PRIVATE
PostUp = iptables -A FORWARD -i wg0 -j ACCEPT; iptables -t nat -A POSTROUTING -o $PRIMARY_IF -j MASQUERADE
PostDown = iptables -D FORWARD -i wg0 -j ACCEPT; iptables -t nat -D POSTROUTING -o $PRIMARY_IF -j MASQUERADE

# Add client peers dynamically or via: wg set wg0 peer <PUBKEY> allowed-ips 10.0.0.2/32
EOF

# Enable IP forwarding
echo "net.ipv4.ip_forward=1" >> /etc/sysctl.conf
sysctl -p

# Enable WireGuard on boot
systemctl enable wg-quick@wg0
systemctl start wg-quick@wg0 2>/dev/null || true

echo ""
echo "=== Setup Complete ==="
echo "Add these to your .env file:"
echo "WG_SERVER_PRIVATE_KEY=$SERVER_PRIVATE"
echo "WG_SERVER_PUBLIC_KEY=$SERVER_PUBLIC"
echo "WG_SERVER_ENDPOINT=<YOUR_DOMAIN_OR_IP>:51820"
echo ""
echo "Open firewall: ufw allow 51820/udp && ufw allow 5000/tcp && ufw enable"
