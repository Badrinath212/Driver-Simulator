global.WebSocket = require("ws");

const SockJS = require("sockjs-client");
const Stomp = require("stompjs");

const TOTAL_DRIVERS = 50;

for (let i = 1; i <= TOTAL_DRIVERS; i++) {

    const driverId = i;

    const socket =
        new SockJS("http://localhost:8080/ws");

    const stompClient =
        Stomp.over(socket);

    stompClient.debug = () => {};

    stompClient.connect(

        {},

        function() {

            console.log(
                `Driver ${driverId} connected`
            );

            stompClient.subscribe(

                `/topic/driver/${driverId}`,

                function(message) {

                    try {

                        const rideData =
                            JSON.parse(message.body);

                        console.log(
                            `Driver ${driverId} received ride ${rideData.rideId}`
                        );

                        // simulate concurrent acceptance

                        const responseDelay =
                            Math.floor(
                                Math.random() * 1000
                            );

                        setTimeout(() => {

                            const response = {

                                rideId:
                                    rideData.rideId,

                                driverId:
                                    driverId,

                                status:
                                    "ACCEPTED"
                            };

                            stompClient.send(

                                "/app/ride-response",

                                {},

                                JSON.stringify(response)
                            );

                            console.log(
                                `Driver ${driverId} ACCEPTED ride ${rideData.rideId}`
                            );

                        }, responseDelay);

                    } catch(error) {

                        // handles plain string messages

                        console.log(
                            `Driver ${driverId}: ${message.body}`
                        );
                    }
                }
            );
        },

        function(error) {

            console.log(
                `Driver ${driverId} connection error`
            );

            console.log(error);
        }
    );

    socket.onclose = function() {

        console.log(
            `Driver ${driverId} disconnected`
        );
    };
}