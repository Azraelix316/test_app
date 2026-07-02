import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, UpdateCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { fromIni } from "@aws-sdk/credential-providers"; // Import the provider
// Configure client to point to local DynamoDB
const client = new DynamoDBClient({
credentials: fromIni({ profile: "test_only" })
});

const docClient = DynamoDBDocumentClient.from(client);

async function pushData(matchData) {
    const command = new PutCommand({
        TableName: "test_table", // Ensure this table exists locally
        Item: matchData
    });

    try {
        const response = await docClient.send(command);
        console.log("Success:", response);
    } catch (err) {
        console.error("Error:", err);
    }
}


async function deleteData(id) {
    const command = new DeleteCommand({
        TableName: "test_table",
        Key: { "id": id }
    });
    
    try {
        const response = await docClient.send(command);
        console.log("Delete Success:", response);
    }
    catch (err) {
        console.error("Delete Error:", err);
    }
}

pushData({
    id: "1",
    race_name: "Morning Sprint",
    race_type: "2-person_ftms_race",
    start_time: "2026-07-02T08:15:00.000Z",
    duration_seconds: 742,

    participants: [
        {
            athlete_id: "person_a",
            name: "Alex",
            ftms: {
                distance_m: 4210,
                avg_speed_kph: 20.4,
                max_speed_kph: 28.1,
                cadence_rpm: 92,
                avg_power_w: 245,
                max_power_w: 510,
                heart_rate_bpm: 168,
                resistance_level: 8
            },
            split_times_seconds: [188, 182, 176, 196],
            finish_position: 1,
            finish_time_seconds: 742
        },
        {
            athlete_id: "person_b",
            name: "Jordan",
            ftms: {
                distance_m: 4085,
                avg_speed_kph: 19.8,
                max_speed_kph: 27.3,
                cadence_rpm: 88,
                avg_power_w: 232,
                max_power_w: 487,
                heart_rate_bpm: 173,
                resistance_level: 8
            },
            split_times_seconds: [193, 185, 181, 203],
            finish_position: 2,
            finish_time_seconds: 758
        }
    ],

    race_summary: {
        winner: "Alex",
        winning_margin_seconds: 16,
        total_laps: 4,
        venue: "Indoor track",
        status: "completed"
    },

    telemetry: [
        {
            elapsed_seconds: 0,
            leader: "tie",
            person_a: { distance_m: 0, speed_kph: 0, power_w: 0 },
            person_b: { distance_m: 0, speed_kph: 0, power_w: 0 }
        },
        {
            elapsed_seconds: 180,
            leader: "Alex",
            person_a: { distance_m: 1040, speed_kph: 21.1, power_w: 252 },
            person_b: { distance_m: 1018, speed_kph: 20.7, power_w: 244 }
        },
        {
            elapsed_seconds: 360,
            leader: "Alex",
            person_a: { distance_m: 2145, speed_kph: 20.8, power_w: 248 },
            person_b: { distance_m: 2092, speed_kph: 20.1, power_w: 236 }
        },
        {
            elapsed_seconds: 540,
            leader: "Jordan",
            person_a: { distance_m: 3190, speed_kph: 19.9, power_w: 240 },
            person_b: { distance_m: 3215, speed_kph: 20.4, power_w: 249 }
        },
        {
            elapsed_seconds: 742,
            leader: "Alex",
            person_a: { distance_m: 4210, speed_kph: 20.4, power_w: 245 },
            person_b: { distance_m: 4085, speed_kph: 19.8, power_w: 232 }
        },
        {
            elapsed_seconds: 900,
            leader: "Jordan",
            person_a: { distance_m: 382, speed_kph: 0, power_w: 0 },
            person_b: { distance_m: 1928, speed_kph: 0, power_w: 0 }
        },
    ]
});


pushData({
    id: "2",
    race_name: "Morning Sprint",
    race_type: "2-person_ftms_race",
    start_time: "2026-07-02T08:15:00.000Z",
    duration_seconds: 742,

    participants: [
        {
            athlete_id: "person_a",
            name: "Alex",
            ftms: {
                distance_m: 4210,
                avg_speed_kph: 20.4,
                max_speed_kph: 28.1,
                cadence_rpm: 92,
                avg_power_w: 245,
                max_power_w: 510,
                heart_rate_bpm: 168,
                resistance_level: 8
            },
            split_times_seconds: [188, 182, 176, 196],
            finish_position: 1,
            finish_time_seconds: 742
        },
        {
            athlete_id: "person_b",
            name: "Jordan",
            ftms: {
                distance_m: 4085,
                avg_speed_kph: 19.8,
                max_speed_kph: 27.3,
                cadence_rpm: 88,
                avg_power_w: 232,
                max_power_w: 487,
                heart_rate_bpm: 173,
                resistance_level: 8
            },
            split_times_seconds: [193, 185, 181, 203],
            finish_position: 2,
            finish_time_seconds: 758
        }
    ],

    race_summary: {
        winner: "Alex",
        winning_margin_seconds: 16,
        total_laps: 4,
        venue: "Indoor track",
        status: "completed"
    },

    telemetry: [
        {
            elapsed_seconds: 0,
            leader: "tie",
            person_a: { distance_m: 0, speed_kph: 0, power_w: 0 },
            person_b: { distance_m: 0, speed_kph: 0, power_w: 0 }
        },
        {
            elapsed_seconds: 180,
            leader: "Alex",
            person_a: { distance_m: 1040, speed_kph: 21.1, power_w: 252 },
            person_b: { distance_m: 1018, speed_kph: 20.7, power_w: 244 }
        },
        {
            elapsed_seconds: 360,
            leader: "Alex",
            person_a: { distance_m: 2145, speed_kph: 20.8, power_w: 248 },
            person_b: { distance_m: 2092, speed_kph: 20.1, power_w: 236 }
        },
        {
            elapsed_seconds: 540,
            leader: "Jordan",
            person_a: { distance_m: 3190, speed_kph: 19.9, power_w: 240 },
            person_b: { distance_m: 3215, speed_kph: 20.4, power_w: 249 }
        },
        {
            elapsed_seconds: 742,
            leader: "Alex",
            person_a: { distance_m: 4210, speed_kph: 20.4, power_w: 245 },
            person_b: { distance_m: 4085, speed_kph: 19.8, power_w: 232 }
        }
    ]
});



pushData({
    id: "3",
    race_name: "Midday Dash",
    race_type: "2-person_ftms_race",
    start_time: "2026-07-02T12:00:00.000Z",
    duration_seconds: 615,
    participants: [
        {
            athlete_id: "person_c",
            name: "Sam",
            ftms: { distance_m: 5000, avg_speed_kph: 29.3, max_speed_kph: 35.2, cadence_rpm: 105, avg_power_w: 310, max_power_w: 620, heart_rate_bpm: 182, resistance_level: 6 },
            split_times_seconds: [152, 153, 154, 156],
            finish_position: 1,
            finish_time_seconds: 615
        },
        {
            athlete_id: "person_d",
            name: "Taylor",
            ftms: { distance_m: 4998, avg_speed_kph: 29.2, max_speed_kph: 35.0, cadence_rpm: 104, avg_power_w: 308, max_power_w: 615, heart_rate_bpm: 184, resistance_level: 6 },
            split_times_seconds: [153, 153, 154, 156],
            finish_position: 2,
            finish_time_seconds: 616
        }
    ],
    race_summary: {
        winner: "Sam",
        winning_margin_seconds: 1,
        total_laps: 4,
        venue: "Velodrome",
        status: "completed"
    },
    telemetry: [
        { elapsed_seconds: 0, leader: "tie", person_a: { distance_m: 0, speed_kph: 0, power_w: 0 }, person_b: { distance_m: 0, speed_kph: 0, power_w: 0 } },
        { elapsed_seconds: 615, leader: "Sam", person_a: { distance_m: 5000, speed_kph: 29.3, power_w: 310 }, person_b: { distance_m: 4998, speed_kph: 29.2, power_w: 308 } }
    ]
});

pushData({
    id: "4",
    race_name: "Endurance Hour",
    race_type: "2-person_ftms_race",
    start_time: "2026-07-02T09:00:00.000Z",
    duration_seconds: 3600,
    participants: [
        {
            athlete_id: "person_e",
            name: "Pat",
            ftms: { distance_m: 18500, avg_speed_kph: 18.5, max_speed_kph: 22.0, cadence_rpm: 75, avg_power_w: 180, max_power_w: 300, heart_rate_bpm: 145, resistance_level: 4 },
            split_times_seconds: [900, 900, 900, 900],
            finish_position: 1,
            finish_time_seconds: 3600
        },
        {
            athlete_id: "person_f",
            name: "Casey",
            ftms: { distance_m: 17200, avg_speed_kph: 17.2, max_speed_kph: 20.5, cadence_rpm: 72, avg_power_w: 165, max_power_w: 280, heart_rate_bpm: 140, resistance_level: 4 },
            split_times_seconds: [880, 910, 920, 890],
            finish_position: 2,
            finish_time_seconds: 3600
        }
    ],
    race_summary: {
        winner: "Pat",
        winning_margin_seconds: 1300, // Distance-based margin
        total_laps: 4,
        venue: "Outdoor Course",
        status: "completed"
    },
    telemetry: [
        { elapsed_seconds: 0, leader: "tie", person_a: { distance_m: 0, speed_kph: 0, power_w: 0 }, person_b: { distance_m: 0, speed_kph: 0, power_w: 0 } },
        { elapsed_seconds: 3600, leader: "Pat", person_a: { distance_m: 18500, speed_kph: 18.5, power_w: 180 }, person_b: { distance_m: 17200, speed_kph: 17.2, power_w: 165 } }
    ]
});

pushData({
    id: "5",
    race_name: "Sunset Pursuit",
    race_type: "2-person_ftms_race",
    start_time: "2026-07-02T18:30:00.000Z",
    duration_seconds: 900,
    participants: [
        {
            athlete_id: "person_g",
            name: "Riley",
            ftms: { distance_m: 6000, avg_speed_kph: 24.0, max_speed_kph: 30.0, cadence_rpm: 95, avg_power_w: 260, max_power_w: 550, heart_rate_bpm: 165, resistance_level: 7 },
            split_times_seconds: [200, 210, 230, 260],
            finish_position: 2,
            finish_time_seconds: 900
        },
        {
            athlete_id: "person_h",
            name: "Morgan",
            ftms: { distance_m: 6200, avg_speed_kph: 24.8, max_speed_kph: 28.5, cadence_rpm: 92, avg_power_w: 255, max_power_w: 450, heart_rate_bpm: 160, resistance_level: 7 },
            split_times_seconds: [210, 215, 220, 255],
            finish_position: 1,
            finish_time_seconds: 885
        }
    ],
    race_summary: {
        winner: "Morgan",
        winning_margin_seconds: 15,
        total_laps: 4,
        venue: "Virtual Park",
        status: "completed"
    },
    telemetry: [
        { elapsed_seconds: 450, leader: "Riley", person_a: { distance_m: 3200, speed_kph: 25.0, power_w: 270 }, person_b: { distance_m: 3100, speed_kph: 24.5, power_w: 260 } },
        { elapsed_seconds: 885, leader: "Morgan", person_a: { distance_m: 5900, speed_kph: 22.0, power_w: 240 }, person_b: { distance_m: 6200, speed_kph: 24.8, power_w: 255 } }
    ]
});