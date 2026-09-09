function decodeUplink(input) {
    var bytes = input.bytes;

    var num = bytes[0] * 256 + bytes[1];

    // Relay control is protected by the device firmware:
    // the device executes relay ON/OFF commands only when the supply voltage
    // is within 18.00V to 26.00V, inclusive. Commands received outside this
    // range are ignored. The fields below only report the current relay states.
    var Relay_1 = bytes[2];
    var Relay_2 = bytes[3];
    var Relay_3 = bytes[4];
    var Relay_4 = bytes[5];
    
    var temperature = bytes[6] * 256 + bytes[7];
    if (temperature >= 0x8000) {
        temperature -= 0x10000;
    }
    temperature = temperature / 100.0;

    // Device supply voltage in volts; the firmware uses this value to determine
    // whether relay control is allowed.(18-26V)
    var pwr = (bytes[8] * 256 + bytes[9]) / 100;

    var interval = (
        bytes[10] * 16777216 +
        bytes[11] * 65536 +
        bytes[12] * 256 +
        bytes[13]
    ) / 1000;

    var time = (input.bytes[14]* 16777216 + input.bytes[15]* 65536 + input.bytes[16] * 256 + input.bytes[17]); //interval when valve is open

    var d = new Date(time * 1000);

    // 格式化为 "YYYY-MM-DD HH:mm:ss"（UTC）
    var timeStr =
        d.getUTCFullYear() + "-" +
        String(d.getUTCMonth() + 1).padStart(2, "0") + "-" +
        String(d.getUTCDate()).padStart(2, "0") + " " +
        String(d.getUTCHours()).padStart(2, "0") + ":" +
        String(d.getUTCMinutes()).padStart(2, "0") + ":" +
        String(d.getUTCSeconds()).padStart(2, "0");

    return {
        data: {
            field1: Relay_1,//RELAY1   :0-OFF; 1-ON
            field2: Relay_2,//RELAY2   :0-OFF; 1-ON
            field3: Relay_3,//RELAY3   :0-OFF; 1-ON
            field4: Relay_4,//RELAY4   :0-OFF; 1-ON
            field5: temperature,
            field6: interval,
            pwr: pwr,
            device_time: timeStr,//时间
            device_time_unix: time
        },
        warnings: [],
        errors: []
  };
}
// .................................................................................................
// .................................................................................................
// .................................................................................................
// Downlink.........................................................................................
// .................................................................................................
// .................................................................................................
// .................................................................................................
// Encoder function to be used in the TTN console for downlink payload

// fPort 1   modification interval
// Encoder function for port 1
function Encoder(input) {
    var minutes = input.minutes;

    // Converting minutes to seconds
    var seconds = minutes * 60;

    // If the number of seconds is less than 300 seconds, set it to 300 seconds
    if (seconds < 300) {
        seconds = 300;
    }

    var payload = [
        (seconds >> 24) & 0xFF,
        (seconds >> 16) & 0xFF,
        (seconds >> 8) & 0xFF,
        seconds & 0xFF
    ];

    return payload;
}

// Encoder function to be used in the TTN console for downlink payload
// fPort 6   RELAY1   : 0-OFF; 1-ON
// fPort 7   RELAY2   : 0-OFF; 1-ON
// fPort 8   RELAY3   : 0-OFF; 1-ON
// fPort 9   RELAY4   : 0-OFF; 1-ON

function encodeDownlink(input) {
  // Get the relay status from user input; the relay is identified by the fPort
  var relayStatus = input.RELAY;  // User input: 0 or 1
  var fPort = input.fPort;        // Get fPort (6, 7, 8, or 9)

  // Ensure that relayStatus only accepts 0 or 1
  relayStatus = relayStatus === 1 ? 1 : 0;

  // Determine the relay state based on fPort
  var payload = [relayStatus];

  // Return the downlink message in the format required by TTN
  return {
    bytes: payload,  // Byte array to send
    fPort: fPort,    // Dynamically set fPort
    warnings: [],
    errors: []
  };
}
