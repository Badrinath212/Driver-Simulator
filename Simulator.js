const SockJS = require("sockjs-client");
const Stomp = require("stompjs");

global.WebSocket = require("ws");

const TOTAL_DRIVERS = 50;

for (let i = 1; i <= TOTAL_DRIVERS; i++) {

    const driverId = i;

    const socket =
        new SockJS("http://localhost:8080/ws");

    const stompClient =
        Stomp.over(socket);

    stompClient.connect({}, function() {

        console.log(
            `Driver ${driverId} connected`
        );

        stompClient.subscribe(

            `/topic/driver/${driverId}`,

            function(message) {

                const rideData =
                    JSON.parse(message.body);

                console.log(
                    `Driver ${driverId} received ride ${rideData.rideId}`
                );
                const shouldRespond =
                    Math.random() < 0.2;

                if (!shouldRespond) {

                    console.log(
                        `Driver ${driverId} ignored ride`
                    );

                    return;
                }

                // random delay 5 to 20 sec
                const responseDelay =
                    Math.floor(
                        Math.random() * 15000
                    ) + 5000;

                setTimeout(() => {

                    const accepted =
                        Math.random() < 0.7;

                    const response = {

                        rideId:
                            rideData.rideId,

                        driverId:
                            driverId,

                        status:
                            accepted
                                ? "ACCEPTED"
                                : "REJECTED"
                    };

                    stompClient.send(

                        "/app/ride-response",

                        {},

                        JSON.stringify(response)
                    );

                    console.log(
                        `Driver ${driverId} ${response.status} after ${responseDelay/1000}s`
                    );

                }, responseDelay);
            }
        );
    });
}